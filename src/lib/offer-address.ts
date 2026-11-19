import { methodKey, parseMethodKey } from './offer-match';
import type { OfferWish } from './offer-types';

/** `CI`, or `CI.mobile_money.orange-money`: none of these characters is escaped in an address. */
const OFFER_PARAM = /^([A-Z]{2})(?:\.(.+))?$/;

/**
 * The `offer` value of an address for a country and, optionally, a method key:
 * `?offer=CI.mobile_money.wave&offer=SN.card`.
 */
export function offerParam(country: string, method?: string): string {
  return method === undefined ? country : `${country}.${method}`;
}

export function wishParam(wish: OfferWish): string {
  return offerParam(wish.country, wish.method === null ? undefined : methodKey(wish.method));
}

/** The wish an `offer` value names (`ci` reads as `CI`), or `null` when the country or the method is malformed. */
export function readWish(value: string): OfferWish | null {
  const match = OFFER_PARAM.exec(value.slice(0, 2).toUpperCase() + value.slice(2));
  const country = match?.[1];
  if (country === undefined) return null;

  const key = match?.[2];
  if (key === undefined) return { country, method: null };

  const method = parseMethodKey(key);

  return method === null ? null : { country, method };
}
