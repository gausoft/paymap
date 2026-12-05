import { countryName } from '../i18n/country-names';
import type { Locale } from '../i18n/locales';
import { catalogueStrings, localePath } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { CountryMethod, CountryRow, CountryService, CountryView } from './country-page-types';
import { quoteFee } from './fee-quote';
import { heroData } from './hero-data';
import type { HeroData, HeroMethod, HeroProvider } from './hero-types';
import { parseMethodKey } from './offer-match';
import { ownLicences } from './own-licences';
import { activeCountries } from './site-countries';
import type { SiteData } from './site-types';
import { recordDate } from './sitemap-lastmod';

/** Round amount fees are quoted on, in the currency of the country. */
const AMOUNTS: Readonly<Record<string, number>> = {
  XOF: 10_000, XAF: 10_000, KES: 1_000, CDF: 50_000, GHS: 100, NGN: 10_000, GNF: 100_000, RWF: 10_000, UGX: 50_000, TZS: 50_000,
  ZMW: 200, ZAR: 200, MWK: 20_000, SLE: 200, MZN: 500, EGP: 500, SZL: 200, LRD: 2_000, SSP: 50_000, MGA: 50_000, BWP: 200, ETB: 1_000, LSL: 200,
};

/** Countries with a page: those where at least one verified provider collects. */
export function countryPageCodes(providers: readonly Provider[]): string[] {
  return activeCountries(providers)
    .map(({ code }) => code)
    .filter((code) => providers.some((provider) => provider.coverage.some((entry) => entry.country === code && entry.methods.length > 0 && entry.collection !== false && (entry.collection === true || entry.payout !== true))));
}

/** Address of a country page without language: `/countries/cote-d-ivoire`. The same slug in every language. */
export function countryPath(code: string): string {
  const slug = countryName('en', code).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

  return `/countries/${slug}`;
}

/** Where a country card leads: its page, or the filtered catalogue when it has none. */
export function countryHref(locale: Locale, code: string, providers: readonly Provider[]): string {
  return countryPageCodes(providers).includes(code) ? localePath(locale, countryPath(code)) : `${localePath(locale, '/providers')}?offer=${code}`;
}

export function countryView(code: string, site: SiteData, locale: Locale): CountryView {
  const labels = catalogueStrings(locale);
  const href = (slug: string): string => localePath(locale, `/providers/${slug}`);
  const data = heroData(site, { countryName: (value) => countryName(locale, value), kinds: labels.methods, providerHref: href });
  const currency = site.lookups.currencies.get(code) ?? '';
  const amount = AMOUNTS[currency];

  if (amount === undefined) throw new Error(`${code}: no quoted amount for currency "${currency}"`);

  const providers = data.providers.filter((provider) => provider.offers.some((offer) => offer.startsWith(`${code}:`)));
  const records = site.published.filter((record) => providers.some((provider) => provider.slug === record.slug));
  const services = providers
    .map((provider) => countryService(code, provider, records))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  const quoted = { code, money: { amount, currency } };
  const methods = offeredMethods(data, code, providers)
    .map((method) => countryMethod(method, quoted, services, providers, site))
    .sort((a, b) => b.rows.length - a.rows.length || a.name.localeCompare(b.name, locale));
  const observed = records.map(recordDate).reduce((latest, date) => (date > latest ? date : latest), '');

  return { code, currency, amount, services, methods, observed };
}

function countryService(code: string, provider: HeroProvider, records: readonly Provider[]): CountryService {
  const record = records.find((candidate) => candidate.slug === provider.slug);

  if (record === undefined) throw new Error(`${provider.slug}: no record`);

  return {
    slug: provider.slug,
    name: provider.name,
    short: record.short_name ?? provider.name,
    href: provider.href,
    initial: provider.initial,
    mark: provider.mark,
    licence: provider.licences.find((licence) => licence.country === code) ?? provider.licences[0],
    licensedHere: ownLicences(record).some((licence) => licence.country === code),
    individuals: record.onboarding.individuals_allowed?.value,
  };
}

/** Card networks are read as "Card"; a kind without brand is offered only when no brand of it is. */
function offeredMethods(data: HeroData, code: string, providers: readonly HeroProvider[]): HeroMethod[] {
  const offered = data.methods.filter((method) => !method.key.startsWith('card.') && providers.some((provider) => provider.offers.includes(`${code}:${method.key}`)));
  const branded = new Set(offered.filter((method) => method.key !== method.kind).map((method) => method.kind));

  return offered.filter((method) => method.key !== method.kind || !branded.has(method.kind));
}

function countryMethod(method: HeroMethod, quoted: { code: string; money: { amount: number; currency: string } }, services: readonly CountryService[], providers: readonly HeroProvider[], site: SiteData): CountryMethod {
  const rows = services.flatMap((service) => countryRow(method, quoted, service, providers));
  const brand = method.key.split('.')[1];
  const short = site.reference.brands.find((candidate) => candidate.id === brand)?.short_name ?? method.name;

  return {
    ...method,
    short,
    rows: [...rows.filter((row) => row.quote !== null), ...rows.filter((row) => row.quote === null)],
    named: rows.filter((row) => !row.unnamed).map((row) => row.service),
  };
}

/** The row of a service for a method, or none when it neither names the method nor an unnamed network of its kind. */
function countryRow(method: HeroMethod, quoted: { code: string; money: { amount: number; currency: string } }, service: CountryService, providers: readonly HeroProvider[]): CountryRow[] {
  const provider = providers.find((candidate) => candidate.slug === service.slug);

  if (provider === undefined) return [];

  const named = provider.offers.includes(`${quoted.code}:${method.key}`);
  const unnamed = !named && provider.offers.includes(`${quoted.code}:${method.kind}`) && !provider.offers.some((offer) => offer.startsWith(`${quoted.code}:${method.kind}.`));
  const choice = parseMethodKey(unnamed ? method.kind : method.key);

  if ((!named && !unnamed) || choice === null) return [];

  return [{ service, unnamed, quote: quoteFee(provider.fees, quoted.code, choice, quoted.money) }];
}
