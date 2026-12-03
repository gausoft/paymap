/** An amount in a currency, as stored in fee rows. */
export interface Money {
  amount: number;
  currency: string;
}

/** The amount fields of a fee row that rules compare with each other. */
export interface FeeAmounts {
  percent?: number | undefined;
  fixed?: Money | undefined;
  cap?: Money | undefined;
  minimum?: Money | undefined;
}

/** Transaction amount band of a tiered fee. */
export interface AmountBand {
  from?: Money | undefined;
  to?: Money | undefined;
}

/** Smallest and largest amount of one payment. */
export interface AmountLimits {
  minimum?: Money | undefined;
  maximum?: Money | undefined;
}

/** Payment limits, for every country or for the one named. */
export interface TransactionLimit extends AmountLimits {
  country?: string | undefined;
}

/** A rule violation, located relative to the object the rule checked. */
export interface RuleProblem {
  path: string[];
  message: string;
}
