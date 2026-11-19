import { wishParam } from './offer-address';
import type { MethodChoice, OfferWish } from './offer-types';

/** Methods a visitor can ask for in one country, on the home picker and in the catalogue. */
export const MAX_METHODS = 3;

/** Countries the catalogue can compare at once. */
export const MAX_COUNTRIES = 3;

/**
 * The wishes once tidied, in their order: no repeat, at most `MAX_COUNTRIES` countries and
 * `MAX_METHODS` methods in each, and no "any method" for a country that names a method,
 * since that method already asks for the country.
 */
export function tidyWishes(wishes: readonly OfferWish[]): OfferWish[] {
  const seen = new Set<string>();
  const countries: string[] = [];
  const kept: OfferWish[] = [];

  for (const wish of wishes) {
    if (!countries.includes(wish.country) && countries.length === MAX_COUNTRIES) continue;
    if (seen.has(wishParam(wish))) continue;
    if (wish.method !== null && kept.filter((entry) => entry.country === wish.country && entry.method !== null).length === MAX_METHODS) continue;

    seen.add(wishParam(wish));
    if (!countries.includes(wish.country)) countries.push(wish.country);
    kept.push(wish);
  }

  return kept.filter((wish) => wish.method !== null || !kept.some((entry) => entry.country === wish.country && entry.method !== null));
}

/** The wishes once a country is asked for again with these methods (none: any method). */
export function withCountry(wishes: readonly OfferWish[], country: string, methods: readonly MethodChoice[]): OfferWish[] {
  const others = wishes.filter((wish) => wish.country !== country);
  const added = methods.length === 0 ? [{ country, method: null }] : methods.map((method) => ({ country, method }));

  return tidyWishes([...others, ...added]);
}

/** The wishes without one of them. */
export function withoutWish(wishes: readonly OfferWish[], removed: OfferWish): OfferWish[] {
  return wishes.filter((wish) => wishParam(wish) !== wishParam(removed));
}

/** Countries named by the wishes, in order. */
export function wishCountries(wishes: readonly OfferWish[]): string[] {
  return [...new Set(wishes.map((wish) => wish.country))];
}
