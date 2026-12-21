import type { FeeChip, FeeSection } from './fee-sheet-types';
import type { FoldedNote } from './folded-note-types';

/** A direction as the sheet draws it: prices in view, notes folded, schedules folded. */
export interface FeeSectionView {
  direction: FeeSection['direction'];
  /** Payer, VAT and plan every fee of the direction shares. */
  facts: string[];
  uniform: FeeSection['uniform'];
  cards: FeeCardView[];
  notes: FoldedNote[];
}

export interface FeeCardView {
  country: string;
  /** How many of the rates were read from a merchant account rather than published. */
  fromAccount: 'none' | 'some' | 'all';
  /** Payer and VAT every fee of the country shares. */
  facts: string;
  blocks: FeeBlockView[];
  notes: FoldedNote[];
}

export interface FeeBlockView {
  plan: string | null;
  facts: string;
  lines: FeeLineView[];
}

/** One method at its price. */
export interface FeeLineView {
  chips: FeeChip[];
  rate: string;
  limits: string;
  /** What must stay next to the price: payer, VAT, origin, and the note when it alone tells two prices apart. */
  text: string;
  restriction: string | undefined;
  /** The price is a lowest one, not the price of each method. */
  starting: boolean;
  /** The schedule by amount the rate sums up, empty for a single price. */
  tiers: FeeTier[];
}

export interface FeeTier {
  band: string;
  rate: string;
}
