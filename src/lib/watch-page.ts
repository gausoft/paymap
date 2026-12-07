import { compareReading } from './watch-compare';
import { diffFacts } from './watch-facts-diff';
import { EXTRACTOR_VERSION, type FactExtractor } from './watch-facts';
import type { Finding, PageReading, PageSnapshot, Validators, WatchedPage } from './watch-types';

/** What it takes to look at one page, with the network and the clock passed in. */
export interface InspectContext {
  page: WatchedPage;
  previous: PageSnapshot | undefined;
  extract: FactExtractor;
  /** Conditional when validators are given: the server may answer "not modified". */
  read: (url: string, validators?: Validators) => Promise<PageReading>;
  /** Waits before the confirming reading. */
  pause: () => Promise<void>;
}

/**
 * Reads a page and compares it. A change is reported only if a second reading, after a pause, shows
 * the same facts: a page serving two versions, or a half-deployed one, is not a change.
 */
export async function inspectPage(context: InspectContext): Promise<Finding> {
  const { page, previous, extract, read, pause } = context;
  const first = compareReading(page, await read(page.url, validatorsOf(previous)), previous, extract);

  if (first.verdict !== 'changed') return first;

  await pause();

  const second = compareReading(page, await read(page.url), previous, extract);

  if (second.verdict === 'changed' && sameFacts(first, second)) return second;
  if (second.verdict === 'unchanged') return second;

  return { page, verdict: 'unchanged', unconfirmed: true };
}

function sameFacts(first: Finding, second: Finding): boolean {
  const diff = diffFacts(first.reading?.facts ?? [], second.reading?.facts ?? []);

  return diff.added.length + diff.removed.length === 0;
}

/**
 * Validators are sent only when the snapshot is comparable with a fresh reading. A 304 would otherwise
 * keep facts written by an older extractor alive. The confirming reading never sends them.
 */
function validatorsOf(previous: PageSnapshot | undefined): Validators {
  if (previous?.facts === undefined || (previous.extractor ?? 0) !== EXTRACTOR_VERSION) return {};

  return {
    ...(previous.etag === undefined ? {} : { etag: previous.etag }),
    ...(previous.last_modified === undefined ? {} : { last_modified: previous.last_modified }),
  };
}
