import { diffFacts } from './watch-facts-diff';
import { hashText } from './watch-extract';
import { EXTRACTOR_VERSION, MAX_FACTS } from './watch-facts';
import type { FactExtractor } from './watch-facts-types';
import type { FailureKind, Finding, PageReading, PageSnapshot, WatchedPage } from './watch-types';

/** Characters of a document fingerprint recorded as its fact. */
const DOCUMENT_FACT_CHARS = 16;

/**
 * A page that had at least this many facts and now shows at most `VANISHED_MAX_LEFT` of them, under
 * `VANISHED_RATIO` of the old count, was most likely replaced by a stub (soft block, script-only shell).
 * A page with fewer facts is too thin to tell a stub from an edit.
 */
const VANISHED_MIN_PREVIOUS = 3;
const VANISHED_MAX_LEFT = 2;
const VANISHED_RATIO = 0.2;

/**
 * Compares one fresh reading with what was recorded last time, fact by fact.
 * A page whose wording moved but whose facts did not is unchanged. Facts written by another version of the
 * extractor are not comparable: the page is re-baselined, never reported as changed.
 */
export function compareReading(page: WatchedPage, reading: PageReading, previous: PageSnapshot | undefined, extract: FactExtractor): Finding {
  if (!reading.ok) return unreadable(page, reading.kind, reading.reason, previous);
  if ('notModified' in reading) return notModified(page, previous);

  const facts = factsOf(reading, extract);

  if (facts.length > MAX_FACTS) return unreadable(page, 'error', 'too many facts: not a pricing page', previous);

  const fresh = {
    hash: hashText(reading.text),
    facts,
    ...(reading.validators === undefined ? {} : { validators: reading.validators }),
  };

  if (previous?.facts === undefined || (previous.extractor ?? 0) !== EXTRACTOR_VERSION) return { page, verdict: 'baseline', reading: fresh };
  if (vanished(previous.facts, facts)) return unreadable(page, 'needs-script', 'the facts vanished: the page is probably a stub or a block', previous);
  if (previous.facts.length === 0 && facts.length > 0) return { page, verdict: 'baseline', reading: fresh };

  const diff = diffFacts(previous.facts, facts);

  if (diff.added.length + diff.removed.length === 0) {
    return { page, verdict: 'unchanged', textOnly: previous.hash !== fresh.hash, reading: fresh };
  }

  return { page, verdict: 'changed', diff, reading: fresh };
}

function factsOf(reading: Extract<PageReading, { text: string }>, extract: FactExtractor): string[] {
  if (reading.document === undefined) return extract(reading.text);

  return [`document ${reading.document.slice(0, DOCUMENT_FACT_CHARS)}`];
}

function vanished(before: string[], after: string[]): boolean {
  return before.length >= VANISHED_MIN_PREVIOUS && after.length <= VANISHED_MAX_LEFT && after.length < before.length * VANISHED_RATIO;
}

/** A page that could not be read. "Gone" counts consecutive sightings: one 404 can be a deploy in progress. */
function unreadable(page: WatchedPage, failure: FailureKind, reason: string, previous: PageSnapshot | undefined): Finding {
  const finding: Finding = { page, verdict: 'unreadable', failure, reason };

  if (failure !== 'gone') return finding;

  return { ...finding, goneCount: (previous?.gone_count ?? 0) + 1 };
}

/** A 304 is only asked for when the snapshot is current, so it means "same facts, same text". */
function notModified(page: WatchedPage, previous: PageSnapshot | undefined): Finding {
  if (previous?.facts === undefined) return unreadable(page, 'error', 'HTTP 304 without a recorded reading', previous);

  const validators = { ...(previous.etag === undefined ? {} : { etag: previous.etag }), ...(previous.last_modified === undefined ? {} : { last_modified: previous.last_modified }) };

  return { page, verdict: 'unchanged', textOnly: false, notModified: true, reading: { hash: previous.hash, facts: previous.facts, validators } };
}
