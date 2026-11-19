import type { CatalogueChip, CatalogueLabels, CatalogueQuery, ChipFilter } from './catalogue-types';
import { withoutWish } from './offer-wishes';
import type { OfferWish } from './offer-types';
import { flagUrl } from './site-format';

/**
 * One chip per filter the address carries, in reading order: each country and method pair
 * with its flag, then the profile. `countryName` turns a code into a name in the page language.
 */
export function catalogueChips(query: CatalogueQuery, labels: CatalogueLabels, countryName: (code: string) => string): CatalogueChip[] {
  const chips: CatalogueChip[] = query.wishes.map((wish) => {
    const country = countryName(wish.country);
    const method = wish.method === null ? null : methodLabel(wish, labels);

    return { filter: { wish }, label: method ?? country, name: method === null ? country : `${country}, ${method}`, flag: flagUrl(wish.country) };
  });

  if (query.profile === 'individual') chips.push({ filter: 'profile', label: labels.individual, name: labels.individual });

  return chips;
}

function methodLabel(wish: OfferWish, labels: CatalogueLabels): string | null {
  if (wish.method === null) return null;

  const brand = wish.method.brand;

  return brand === undefined ? labels.methods[wish.method.kind] : (labels.brands[brand] ?? brand);
}

/** The query once a chip is removed. */
export function withoutChip(query: CatalogueQuery, filter: ChipFilter): Partial<CatalogueQuery> {
  if (filter === 'profile') return { profile: 'company' };

  return { wishes: withoutWish(query.wishes, filter.wish) };
}
