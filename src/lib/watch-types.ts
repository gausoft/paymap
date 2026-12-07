import type { FactsDiff } from './watch-facts-types';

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
  /** Version of the fact extractor that wrote `facts`. Absent before versioning, which counts as 0. */
  extractor?: number;
  /** Sorted facts of the last reading: rates, amounts, country and method names. Never page text. */
  facts?: string[];
  checked_at: string;
  changed_at: string;
  /** Cache validators the server sent with the last full answer, sent back to ask "has it moved?". */
  etag?: string;
  last_modified?: string;
  /** Day of the last full (unconditional) reading. A 304 is trusted only for a few days after it. */
  full_read_at?: string;
  /** Consecutive readings that said the page is gone (404 or 410). Absent when the last reading was not "gone". */
  gone_count?: number;
}

/** Snapshots by URL. */
export type SnapshotFile = Record<string, PageSnapshot>;

export type Verdict = 'baseline' | 'unchanged' | 'changed' | 'unreadable';

/** Why a page could not be read. Only an `error` says nothing about the page itself. */
export type FailureKind = 'blocked' | 'gone' | 'robots' | 'needs-script' | 'error';

/** A page that was not read, and why. A blocked page is never hashed or compared. */
export interface Failure {
  ok: false;
  kind: FailureKind;
  reason: string;
}

export interface Finding {
  page: WatchedPage;
  verdict: Verdict;
  /** Why a page is unreadable: HTTP status, robots.txt, network error, script-rendered page. */
  reason?: string;
  failure?: FailureKind;
  /** For a "gone" page: how many consecutive readings said so, this one included. */
  goneCount?: number;
  /** Facts added and removed, for a page that changed. */
  diff?: FactsDiff;
  /** Facts differed once but the second reading did not agree: not reported, nothing recorded. */
  unconfirmed?: boolean;
  /** The confirmation budget of the run was spent: the change is left for the next run, not reported. */
  deferred?: boolean;
  /** The server said 304: nothing was read, the recorded facts stand. */
  notModified?: boolean;
  /** The page moved in wording only: same facts, different text. */
  textOnly?: boolean;
  /** Hash and facts of this reading, kept for the next run. */
  reading?: { hash: string; facts: string[]; validators?: Validators };
}

/** What a server said about the version of a page it served. */
export interface Validators {
  etag?: string;
  last_modified?: string;
}

/** The server answered 304: the page is the one recorded. */
export interface NotModified {
  ok: true;
  notModified: true;
}

/** `document` is the fingerprint of a page that is not HTML (a PDF), whose text says nothing. */
export type PageReading = { ok: true; text: string; document?: string; validators?: Validators } | NotModified | Failure;
