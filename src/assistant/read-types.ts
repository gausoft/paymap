import type { Money } from '../lib/fee-quote-types';
import type { MethodChoice, MethodKind } from '../lib/offer-types';
import type { SearchEntity } from '../search/types';
import type { ConditionId } from './types';

/** What the assistant needs to read a message: the search entities, brand kinds and country currencies. */
export interface ReadingReference {
  readonly entities: readonly SearchEntity[];
  /** Kind of each payment brand, by brand id: `wave` is a wallet, `orange-money` mobile money. */
  readonly brandKinds: Readonly<Record<string, MethodKind>>;
  /** Countries where each payment brand exists, by brand id. */
  readonly brandCountries: Readonly<Record<string, readonly string[]>>;
  /** Currency of each country, by code: `CI` pays in `XOF`. */
  readonly currencies: Readonly<Record<string, string>>;
}

/** What a free message says, before any question. Anything not found is left to a question. */
export interface MessageReading {
  readonly country: string | null;
  readonly methods: readonly MethodChoice[];
  readonly amount: Money | null;
  readonly wanted: readonly ConditionId[];
}
