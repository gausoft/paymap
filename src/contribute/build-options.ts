import { catalogueStrings, localePath, providerStrings, ui } from '../i18n/translate';
import { countryName } from '../i18n/country-names';
import type { Locale } from '../i18n/locales';
import type { Provider } from '../schema/provider';
import { FAMILY_ORDER } from '../lib/catalogue-constants';
import { feeSections } from '../lib/fee-sheet';
import type { FeeChip } from '../lib/fee-sheet-types';
import { flagUrl, methodName } from '../lib/site-format';
import type { SiteData } from '../lib/site-types';
import type { CountryOption, FeeOption, ListedProvider, ProviderOption } from './types';

/** Every published provider, with the fees its sheet shows. */
export function providerOptions(site: SiteData, locale: Locale): ProviderOption[] {
  return site.published.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    href: localePath(locale, `/providers/${provider.slug}`),
    family: FAMILY_ORDER.find((family) => provider.families.includes(family)) ?? null,
    countries: ui(locale).search.countries(new Set(provider.coverage.map((entry) => entry.country)).size),
    mark: site.lookups.marks.get(provider.slug) ?? null,
    fees: feeOptions(provider, site, locale),
  }));
}

/** Names only, for the notice that a provider is already listed. */
export function listedProviders(site: SiteData, locale: Locale): ListedProvider[] {
  return site.published.map(({ slug, name }) => ({ slug, name, href: localePath(locale, `/providers/${slug}`) }));
}

/** The countries of the directory, in alphabetical order of the page language. */
export function countryOptions(site: SiteData, locale: Locale): CountryOption[] {
  return site.scope.map((code) => ({ code, name: countryName(locale, code), flag: flagUrl(code) })).sort((a, b) => a.name.localeCompare(b.name, locale));
}

function feeOptions(provider: Provider, { lookups }: SiteData, locale: Locale): FeeOption[] {
  const strings = providerStrings(locale);
  const fallback = provider.name;
  const chipName = (chip: FeeChip): string => (chip.kind === 'card' ? chip.label : methodName(chip.method, lookups, strings));

  const lines = feeSections(provider, lookups, strings).flatMap((section) =>
    section.cards.flatMap((card) =>
      card.blocks.flatMap((block) =>
        block.lines.map((line) => ({
          label: `${line.chips.map(chipName).join(', ') || fallback} · ${countryName(locale, card.country)}`,
          detail: [strings.directions[section.direction], block.plan, line.limits].filter(Boolean).join(' · '),
          rate: line.rate,
          flag: flagUrl(card.country),
          note: line.note,
        })),
      ),
    ),
  );

  return distinct(lines);
}

/** Fees that read alike carry their note. Those that still read alike are offered once. */
function distinct(lines: readonly (FeeOption & { readonly note: string })[]): FeeOption[] {
  const key = (fee: FeeOption): string => [fee.label, fee.detail, fee.rate].join(' · ');
  const seen = new Map<string, number>();
  for (const line of lines) seen.set(key(line), (seen.get(key(line)) ?? 0) + 1);

  const options = lines.map(({ note, ...fee }) => ((seen.get(key(fee)) ?? 0) > 1 && note !== '' ? { ...fee, detail: `${fee.detail} · ${note}` } : fee));

  return [...new Map(options.map((fee) => [key(fee), fee])).values()];
}

/** Names of the methods a visitor can tick, as the catalogue writes them. */
export function methodLabel(locale: Locale, method: 'mobile_money' | 'card' | 'bank_transfer' | 'ussd' | 'qr'): string {
  return catalogueStrings(locale).methods[method];
}
