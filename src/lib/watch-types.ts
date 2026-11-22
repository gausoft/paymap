/** A page that backs at least one value in the dataset. */
export interface WatchedPage {
  url: string;
  /** Every `provider/source-key` that points to this URL. */
  cited_by: string[];
  /** Latest `observed_at` among those sources: when a maintainer last read the page. */
  observed_at: string;
}

/** What is committed about a page: enough to know it moved, not its content. */
export interface PageSnapshot {
  hash: string;
  checked_at: string;
  changed_at: string;
}

/** Snapshots by URL. */
export type SnapshotFile = Record<string, PageSnapshot>;

export type Verdict = 'baseline' | 'unchanged' | 'changed' | 'unreadable';

/** Lines of readable text that appeared or disappeared since the previous reading. */
export interface TextDiff {
  added: string[];
  removed: string[];
}

export interface Finding {
  page: WatchedPage;
  verdict: Verdict;
  /** Why a page is unreadable: HTTP status, robots.txt, network error, script-rendered page. */
  reason?: string;
  diff?: TextDiff;
  /** Hash and text of this reading, kept for the next run. */
  reading?: { hash: string; text: string };
}

export type PageReading = { ok: true; text: string } | { ok: false; reason: string };
