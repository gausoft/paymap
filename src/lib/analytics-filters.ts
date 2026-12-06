import { reportSearch, track } from './analytics';
import type { CatalogueQuery } from './catalogue-types';
import type { OfferWish } from './offer-types';

/**
 * Counts what a visitor just chose in the catalogue toolbar: a search, a family, an order,
 * a profile, and each country or method newly added. Removing a filter is not counted.
 */
export function reportCatalogueChange(before: CatalogueQuery, after: CatalogueQuery, results: number): void {
  if (before.text !== after.text) reportSearch(after.text, results, 'catalogue');

  if (before.family !== after.family && after.family !== null) track('filter', { kind: 'family', value: after.family });
  if (before.sort !== after.sort) track('filter', { kind: 'sort', value: after.sort });
  if (before.profile !== after.profile) track('filter', { kind: 'profile', value: after.profile });

  const knownCountries = new Set(before.wishes.map((wish) => wish.country));

  for (const wish of addedWishes(before.wishes, after.wishes)) {
    if (!knownCountries.has(wish.country)) track('filter', { kind: 'country', value: wish.country });
    if (wish.method !== null) track('filter', { kind: 'method', value: wish.method.brand ?? wish.method.kind });
  }
}

function addedWishes(before: readonly OfferWish[], after: readonly OfferWish[]): OfferWish[] {
  const known = new Set(before.map(wishKey));

  return after.filter((wish) => !known.has(wishKey(wish)));
}

function wishKey(wish: OfferWish): string {
  return `${wish.country}:${wish.method?.kind ?? ''}:${wish.method?.brand ?? ''}`;
}
