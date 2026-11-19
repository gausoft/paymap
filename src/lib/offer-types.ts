import type { METHOD_KINDS } from '../schema/constants';

export type MethodKind = (typeof METHOD_KINDS)[number];

/** Account profiles, in the order the picker offers them. */
export const PROFILES = ['individual', 'company'] as const;

/** A payment method a visitor picks: a whole kind (`card`), or one brand of it (`mobile_money.orange-money`). */
export interface MethodChoice {
  kind: MethodKind;
  brand?: string | undefined;
}

/**
 * Who opens the account. `individual` keeps only providers whose sourced onboarding
 * says individuals without a company are accepted; `company` keeps every provider.
 */
export type Profile = (typeof PROFILES)[number];

/** What a visitor asks for: collect this method in this country, as this profile. */
export interface OfferChoice {
  country: string;
  method: MethodChoice;
  profile: Profile;
}

/** One pair a visitor asks for: collect in this country, with this method or, when `null`, with any. */
export interface OfferWish {
  country: string;
  method: MethodChoice | null;
}

/** What answers a list of wishes: the items meeting the most of them, and how many that is. */
export interface BestMatches<T> {
  matches: T[];
  answered: number;
}
