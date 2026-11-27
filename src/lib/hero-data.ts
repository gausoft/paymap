import { METHOD_KINDS } from '../schema/constants';
import type { Provider } from '../schema/provider';
import { badgeTone } from './catalogue';
import { feeRules } from './fee-quote';
import type { HeroCountry, HeroData, HeroMethod, HeroProvider, HeroState } from './hero-types';
import { initialState } from './hero-select';
import { describesCollection, methodKey, offerKeys, opensToIndividuals } from './offer-match';
import type { MethodKind } from './offer-types';
import { initial } from './site-format';
import type { BadgeLogo, SiteData } from './site-types';
import { transparency } from './transparency';

/** Côte d'Ivoire and Orange Money for 10,000 XOF, as an individual: the question the home page opens on. */
const PREFERRED: HeroState = { country: 'CI', methods: ['mobile_money.orange-money'], amount: 10_000, profile: 'individual' };

/** Names in the page language, given by the caller. */
export interface HeroLabels {
  countryName: (code: string) => string;
  kinds: Record<MethodKind, string>;
  /** `/providers/x` in the page language. */
  providerHref: (slug: string) => string;
}

/** The picker data of a build: verified providers only, every name already in the page language. */
export function heroData(site: SiteData, labels: HeroLabels): HeroData {
  const providers = site.published.map((provider) => heroProvider(provider, site, labels));
  const base = {
    providers,
    countries: heroCountries(providers, site, labels),
    methods: heroMethods(site.published, site, labels),
    kinds: labels.kinds,
  };

  return { ...base, initial: initialState(base, PREFERRED) };
}

function heroProvider(provider: Provider, site: SiteData, labels: HeroLabels): HeroProvider {
  const { points, score } = transparency(provider);
  const mark = site.lookups.marks.get(provider.slug);
  const licences = provider.licences.map((licence) => {
    const seal = site.lookups.seals.get(licence.regulator);

    return {
      country: licence.country,
      countryName: labels.countryName(licence.country),
      regulator: licence.regulator.toUpperCase(),
      ...(seal === undefined ? {} : { seal }),
    };
  });

  return {
    slug: provider.slug,
    name: provider.name,
    href: labels.providerHref(provider.slug),
    initial: initial(provider.name),
    tone: badgeTone(provider.name),
    ...(mark === undefined ? {} : { mark }),
    licences,
    score,
    points,
    offers: offerKeys(provider),
    individuals: opensToIndividuals(provider),
    fees: feeRules(provider),
  };
}

/** Countries where a provider collects and whose currency is known, by name in the page language. */
function heroCountries(providers: readonly HeroProvider[], site: SiteData, labels: HeroLabels): HeroCountry[] {
  const codes = new Set(providers.flatMap((provider) => provider.offers.map((offer) => offer.split(':')[0] ?? '')));
  const countries: HeroCountry[] = [];

  for (const code of codes) {
    const currency = site.lookups.currencies.get(code);
    if (currency !== undefined) countries.push({ code, name: labels.countryName(code), currency });
  }

  return countries.sort((a, b) => a.name.localeCompare(b.name));
}

/** Every kind collected somewhere, each followed by its brands, most offered first. */
function heroMethods(providers: readonly Provider[], site: SiteData, labels: HeroLabels): HeroMethod[] {
  const counts = new Map<string, number>();

  for (const provider of providers) {
    for (const entry of provider.coverage) {
      if (!describesCollection(entry)) continue;

      for (const method of entry.methods) {
        counts.set(methodKey(method), (counts.get(methodKey(method)) ?? 0) + 1);
      }
    }
  }

  const kinds = METHOD_KINDS.filter((kind) => [...counts.keys()].some((key) => key === kind || key.startsWith(`${kind}.`)));

  return kinds.flatMap((kind) => [
    withLogo({ key: kind, kind, name: labels.kinds[kind] }, site.lookups.methodBadges.get(kind)),
    ...brandsOf(kind, counts, site),
  ]);
}

function brandsOf(kind: MethodKind, counts: ReadonlyMap<string, number>, site: SiteData): HeroMethod[] {
  return [...counts]
    .filter(([key]) => key.startsWith(`${kind}.`))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([key]) => {
      const brand = key.slice(kind.length + 1);

      return withLogo({ key, kind, name: site.lookups.brands.get(brand) ?? brand }, site.lookups.brandBadges.get(brand));
    });
}

function withLogo(method: HeroMethod, logo: BadgeLogo | undefined): HeroMethod {
  return logo === undefined ? method : { ...method, logo };
}
