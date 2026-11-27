import { countryName } from '../i18n/country-names';
import { localePath } from '../i18n/translate';
import { badgeTone } from './catalogue';
import { normalise } from './search-match';
import type { SearchEntry, SearchIndexInput } from './search-types';
import { initial } from './site-format';

/** Search entries for verified providers, so a visitor finds them by name, country or payment brand. */
export function searchIndex(input: SearchIndexInput): SearchEntry[] {
  return input.providers.map((provider) => {
    const countries = provider.coverage.map((entry) => entry.country);
    const brands = provider.coverage.flatMap((entry) => entry.methods.flatMap((method) => (method.brand ? [method.brand] : [])));
    const words = [
      provider.name,
      ...countries,
      ...countries.map((code) => countryName(input.locale, code)),
      ...brands.map((brand) => input.brands.get(brand) ?? brand),
    ];

    return {
      name: provider.name,
      initial: initial(provider.name),
      mark: input.marks.get(provider.slug) ?? null,
      tone: badgeTone(provider.name),
      href: localePath(input.locale, `/providers/${provider.slug}`),
      meta: input.meta(provider),
      terms: normalise([...new Set(words)].join(' ')),
    };
  });
}
