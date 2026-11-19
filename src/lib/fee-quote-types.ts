import type { MethodKind } from './offer-types';

export interface Money {
  amount: number;
  currency: string;
}

/** One published collection fee, reduced to what a quote needs. Small enough to ship to the browser. */
export interface FeeRule {
  country: string;
  kind: MethodKind;
  brand?: string | undefined;
  percent?: number | undefined;
  fixed?: Money | undefined;
  minimum?: Money | undefined;
  cap?: Money | undefined;
  /** Transaction amount band the rule applies to: from inclusive, to inclusive. */
  from?: Money | undefined;
  to?: Money | undefined;
}
