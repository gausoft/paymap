import type { Provider } from '../schema/provider';

type Fee = Provider['fees'][number];

/** Fees of one direction (collection, payout...): one card per country. */
export interface FeeSection {
  direction: Fee['direction'];
  /** What every fee of the direction shares, said once under its title. */
  shared: string;
  cards: FeeCountry[];
}

export interface FeeCountry {
  country: string;
  /** What the rates read from a merchant account share, empty when the card has none apart. */
  unpublished: string;
  /** What every fee of the country shares, said once at the top of its card. */
  common: string;
  /** The fees outside any plan first, then one block per plan in data order. */
  blocks: FeeBlock[];
}

export interface FeeBlock {
  /** `null` for the fees outside any plan, or when the direction has a single plan. */
  plan: string | null;
  /** What every fee of the plan shares, said once under its name. */
  common: string;
  lines: FeePriceLine[];
}

/** The methods sharing one rate in a country, with the conditions written out. */
export interface FeePriceLine {
  chips: FeeChip[];
  rate: string;
  /** Cap, floor and amount band, under the rate. */
  limits: string;
  /** The conditions of the line, in full sentences. */
  note: string;
}

/** A card without brand is named by its origin; any other method shows its own chip. */
export type FeeChip = { kind: 'card'; label: string } | { kind: 'method'; method: Fee['method'] };
