import type { FactExtractor } from './watch-facts-types';
import type { PageReading, PageSnapshot, Validators, WatchedPage } from './watch-types';

/** How many changes may be re-read per run. Beyond it a change waits for the next run. */
export interface ConfirmBudget {
  remaining: number;
}

/** What it takes to look at one page, with the network and the clock passed in. */
export interface InspectContext {
  page: WatchedPage;
  previous: PageSnapshot | undefined;
  extract: FactExtractor;
  /** Today, `YYYY-MM-DD`: decides whether the last full reading is too old to trust a 304. */
  today: string;
  /** Conditional when validators are given: the server may answer "not modified". */
  read: (url: string, validators?: Validators) => Promise<PageReading>;
  /** Waits before the confirming reading. */
  pause: () => Promise<void>;
  budget: ConfirmBudget;
}
