import { METHOD_KINDS } from '../schema/constants';
import type { Provider } from '../schema/provider';
import type { BestMatches, MethodChoice, MethodKind, OfferChoice, OfferWish, Profile } from './offer-types';

/** Keys a method had before it was filed elsewhere: shared addresses keep working. */
const MOVED: ReadonlyMap<string, string> = new Map([['mobile_money.wave', 'wallet.wave']]);

const PROFILES: readonly Profile[] = ['individual', 'company'];

/** `card`, or `mobile_money.orange-money`: the form a method takes in an address and in offer keys. */
export function methodKey(method: MethodChoice): string {
  return method.brand === undefined ? method.kind : `${method.kind}.${method.brand}`;
}

/** The method a key names, or `null` when the kind is unknown. */
export function parseMethodKey(key: string): MethodChoice | null {
  const [kind, brand, extra] = (MOVED.get(key) ?? key).split('.');
  const known = METHOD_KINDS.find((value): value is MethodKind => value === kind);

  if (known === undefined || extra !== undefined || brand === '') return null;

  return brand === undefined ? { kind: known } : { kind: known, brand };
}

export function parseProfile(value: string | null): Profile | null {
  return PROFILES.find((profile) => profile === value) ?? null;
}

/**
 * Every `COUNTRY:method` a provider collects with, from its sourced coverage. A branded method
 * yields both its kind and its brand: `CI:mobile_money` and `CI:mobile_money.orange-money`.
 * Only coverage that may describe collection counts (see `describesCollection`).
 */
export function offerKeys(provider: Provider): string[] {
  const keys = new Set<string>();

  for (const entry of provider.coverage) {
    if (!describesCollection(entry)) continue;

    for (const method of entry.methods) {
      keys.add(`${entry.country}:${method.kind}`);
      if (method.brand !== undefined) keys.add(`${entry.country}:${methodKey(method)}`);
    }
  }

  return [...keys];
}

/** Countries an offer list collects in: the one rule behind country pages and every count of services. */
export function offerCountries(offers: readonly string[]): Set<string> {
  return new Set(offers.map((offer) => offer.slice(0, offer.indexOf(':'))));
}

/**
 * Whether a coverage entry can stand for collection. A "no" rules it out, and so does an entry
 * whose source only describes payouts: sending money by bank transfer says nothing about receiving it.
 */
export function describesCollection(entry: Provider['coverage'][number]): boolean {
  if (entry.collection !== undefined) return entry.collection;

  return entry.payout !== true;
}

/** Only a sourced "yes" counts: an unknown answer does not open a provider to individuals. */
export function opensToIndividuals(provider: Provider): boolean {
  return provider.onboarding.individuals_allowed?.value === true;
}

/** Whether a provider, described by its offer keys and onboarding, answers a choice. */
export function answersChoice(offers: readonly string[], individuals: boolean, choice: OfferChoice): boolean {
  if (choice.profile === 'individual' && !individuals) return false;

  return offers.includes(`${choice.country}:${methodKey(choice.method)}`);
}

/** Whether offer keys meet a wish: the method in the country, or any method there when none is named. */
export function answersWish(offers: readonly string[], wish: OfferWish): boolean {
  if (wish.method === null) return offers.some((offer) => offer.startsWith(`${wish.country}:`));

  return offers.includes(`${wish.country}:${methodKey(wish.method)}`);
}

/**
 * The items meeting every wish, for the profile. When none meets them all, the items meeting
 * the most of them, so three methods no single provider takes still give an answer
 * ("2 of 3"). No item meets none: with no wish at all, every item of the profile does.
 */
export function bestMatches<T extends { offers: readonly string[]; individuals: boolean }>(
  items: readonly T[],
  wishes: readonly OfferWish[],
  profile: Profile,
): BestMatches<T> {
  const open = items.filter((item) => profile === 'company' || item.individuals);
  const scored = open.map((item) => ({ item, met: wishes.filter((wish) => answersWish(item.offers, wish)).length }));
  const answered = Math.max(0, ...scored.map((row) => row.met));

  if (wishes.length > 0 && answered === 0) return { matches: [], answered: 0 };

  return { matches: scored.filter((row) => row.met === answered).map((row) => row.item), answered };
}
