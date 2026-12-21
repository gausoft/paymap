import type { Fact } from './site-types';

/** A delay in three parts, so the figure can be drawn larger than its words: `Up to` `72` `hours`. */
export interface DelayParts {
  lead: string;
  figure: string;
  unit: string;
}

/** One stated delay, ready to draw: the figure first, then where the money goes and on what terms. */
export interface SettlementFact extends Fact {
  /** `undefined` when the statement names no country. */
  country: string | undefined;
  /** Where the money goes, without the country. */
  destination: string;
  delay: DelayParts;
  /** Short terms that must stay in view: trigger, conditions, page of a disputed delay. */
  tags: string[];
}
