import type { Locale } from '../i18n/locales';
import { catalogueStrings, providerStrings, ui } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { ProfileLogo, ProviderProfile } from './share-card-types';
import { countryName } from '../i18n/country-names';
import { initial } from './site-format';
import type { SiteData } from './site-types';

/** The few facts of a provider sheet that the preview image shows. */
export function providerProfile(locale: Locale, provider: Provider, site: SiteData): ProviderProfile {
  const families = catalogueStrings(locale).families;
  const codes = [...new Set(provider.coverage.map((entry) => entry.country))];

  return {
    families: provider.families.slice(0, 2).map((family) => ({ family, label: families[family].one })),
    initial: initial(provider.name),
    abilities: abilities(locale, provider),
    countries: { codes, names: codes.map((code) => countryName(locale, code)), label: codes.length === 1 ? countryName(locale, codes[0]!) : ui(locale).search.countries(codes.length) },
    methods: methods(locale, provider, site),
  };
}

/** Collect and send, only when a source of the sheet says the provider does it somewhere. */
function abilities(locale: Locale, provider: Provider): string[] {
  const strings = providerStrings(locale).coverage;

  return [
    ...(provider.coverage.some((entry) => entry.collection === true) ? [strings.collect] : []),
    ...(provider.coverage.some((entry) => entry.payout === true) ? [strings.send] : []),
  ];
}

/** Networks and method kinds ranked by the number of countries they are offered in; the provider's own brand is left out. */
function methods(locale: Locale, provider: Provider, site: SiteData): ProviderProfile['methods'] {
  const countriesOf = new Map<string, Set<string>>();
  const logos = new Map<string, ProfileLogo | undefined>();

  for (const entry of provider.coverage) {
    for (const method of entry.methods) {
      if (method.brand === provider.slug) {
        continue;
      }

      const key = method.brand ?? method.kind;
      const logo = method.brand === undefined ? site.lookups.methodBadges.get(method.kind) : site.lookups.brandBadges.get(method.brand);

      if (method.brand !== undefined || logo !== undefined) {
        countriesOf.set(key, (countriesOf.get(key) ?? new Set<string>()).add(entry.country));
        logos.set(key, logo);
      }
    }
  }

  const ranked = [...countriesOf.entries()].sort((a, b) => b[1].size - a[1].size).map(([key]) => logos.get(key));

  return { logos: ranked.filter((logo): logo is ProfileLogo => logo !== undefined), total: ranked.length, label: providerStrings(locale).coverage.methods };
}
