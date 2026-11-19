import type { CatalogueItem, CatalogueQuery } from './catalogue-types';
import { bestMatches } from './offer-match';
import type { BestMatches } from './offer-types';
import { normalise } from './search-match';

/**
 * Items matching the family and the text, then those meeting the most country and method
 * pairs for the profile (see `bestMatches`), in the chosen order. Each word of the text
 * must start a word of the name.
 */
export function filterCatalogue<T extends CatalogueItem>(items: readonly T[], query: CatalogueQuery): BestMatches<T> {
  const words = normalise(query.text).split(/\s+/).filter(Boolean);

  const found = items.filter((item) => {
    if (query.family !== null && !item.families.includes(query.family)) return false;

    const terms = item.terms.split(' ');

    return words.every((word) => terms.some((term) => term.startsWith(word)));
  });

  const { matches, answered } = bestMatches(found, query.wishes, query.profile);
  const ordered = matches.sort((a, b) => {
    const byCountries = query.sort === 'countries' ? b.countries - a.countries : 0;

    return byCountries || a.name.localeCompare(b.name, 'en');
  });

  return { matches: ordered, answered };
}
