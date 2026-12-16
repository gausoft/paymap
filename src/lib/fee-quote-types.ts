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
  /** Whether the published rate includes VAT; absent when the source does not say. */
  vatIncluded?: boolean | undefined;
  /** The source gives the rate as approximate. */
  approximate?: boolean | undefined;
  /** Day the source of the rule was read, `2026-11-04`. */
  observed: string;
}

/** The fee on a payment, its VAT status and the day its rule was read. */
export interface Quote {
  fee: number;
  vatIncluded?: boolean | undefined;
  approximate?: boolean | undefined;
  observed: string;
}
