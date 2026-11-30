import type { FeeRule } from './fee-quote-types';
import type { MethodKind, Profile } from './offer-types';
import type { BadgeLogo, SealColors } from './site-types';
import type { PointLevel, TransparencyPoint } from './transparency-types';

/** A verified provider as the home picker needs it, prepared at build time and shipped to the browser. */
export interface HeroProvider {
  slug: string;
  name: string;
  href: string;
  initial: string;
  tone: number;
  mark?: string;
  /** Registers that list the provider, for the licence badge. */
  licences: HeroLicence[];
  score: number;
  points: Record<TransparencyPoint, PointLevel>;
  offers: string[];
  individuals: boolean;
  fees: FeeRule[];
}

/** A licence as the badge says it: `BCEAO`, and the country it was granted in. */
export interface HeroLicence {
  country: string;
  /** The country in the page language. */
  countryName: string;
  regulator: string;
  /** Colours of the regulator's seal, when its logo's are recorded. */
  seal?: SealColors;
}

export interface HeroCountry {
  code: string;
  name: string;
  currency: string;
}

/** A method a visitor can pick: a brand when the data names one, otherwise a whole kind. */
export interface HeroMethod {
  /** `mobile_money.orange-money` or `card`. */
  key: string;
  kind: MethodKind;
  name: string;
  /** Logo of the brand, or of the method itself (Apple Pay), when one is published. */
  logo?: BadgeLogo;
}

export interface HeroData {
  providers: HeroProvider[];
  /** Countries where at least one provider collects, by name. */
  countries: HeroCountry[];
  methods: HeroMethod[];
  /** Short name of each kind, for the fee card subtitle: `CI · mobile money`. */
  kinds: Record<MethodKind, string>;
  initial: HeroState;
}

/** What the method lists need: the methods with their names, and who collects with what. */
export type MethodSource = Pick<HeroData, 'methods' | 'kinds'> & { providers: ReadonlyArray<{ offers: readonly string[] }> };

/** What the visitor has picked. */
export interface HeroState {
  country: string;
  /** One to `MAX_METHODS` method keys, in the order they were ticked; the first prices the fee card. */
  methods: string[];
  amount: number;
  profile: Profile;
}

/** One row of the fee card. */
export interface FeeRow {
  provider: HeroProvider;
  fee: number;
  vatIncluded: boolean | undefined;
  /** Day the pricing behind the fee was read, `2026-11-04`. */
  observed: string;
}

/** Everything the picker shows for a state. */
export interface HeroView {
  /** Providers taking every method, or else the most of them (see `answered`). */
  matches: HeroProvider[];
  /** How many of the chosen methods the matches take: below the number chosen, the answer is partial. */
  answered: number;
  featured: HeroProvider | null;
  /** Lowest fees first, four at most. */
  fees: FeeRow[];
}
