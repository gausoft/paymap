import type { FeeReach } from './fee-sheet-types';

/** One note of a fold, with what it is about when it does not concern the whole section or card. */
export interface FoldedNote {
  text: string;
  /** Named in words, such as the delay a note explains. */
  about?: string;
  /** Payment methods, each with the countries it concerns. */
  methods?: FeeReach[];
  /** Country codes, drawn as flags. */
  countries?: string[];
}
