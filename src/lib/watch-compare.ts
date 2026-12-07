import { diffFacts } from './watch-facts-diff';
import { hashText } from './watch-extract';
import { EXTRACTOR_VERSION, type FactExtractor } from './watch-facts';
import type { Failure, Finding, PageReading, PageSnapshot, WatchedPage } from './watch-types';

/** Characters of a document fingerprint recorded as its fact. */
const DOCUMENT_FACT_CHARS = 16;

/**
 * Compares one fresh reading with what was recorded last time, fact by fact.
 * A page whose wording moved but whose facts did not is unchanged. Facts written by another version of the
 * extractor are not comparable: the page is re-baselined, never reported as changed.
 */
export function compareReading(page: WatchedPage, reading: PageReading, previous: PageSnapshot | undefined, extract: FactExtractor): Finding {
  if (!reading.ok) return unreadable(page, reading, previous);

  const fresh = { hash: hashText(reading.text), facts: factsOf(reading, extract) };

  if (previous?.facts === undefined || (previous.extractor ?? 0) !== EXTRACTOR_VERSION) {
    return { page, verdict: 'baseline', reading: fresh };
  }

  const diff = diffFacts(previous.facts, fresh.facts);

  if (diff.added.length + diff.removed.length === 0) {
    return { page, verdict: 'unchanged', textOnly: previous.hash !== fresh.hash, reading: fresh };
  }

  return { page, verdict: 'changed', diff, reading: fresh };
}

function factsOf(reading: Extract<PageReading, { ok: true }>, extract: FactExtractor): string[] {
  if (reading.document === undefined) return extract(reading.text);

  return [`document ${reading.document.slice(0, DOCUMENT_FACT_CHARS)}`];
}

/** A page that could not be read. "Gone" counts consecutive sightings: one 404 can be a deploy in progress. */
function unreadable(page: WatchedPage, reading: Failure, previous: PageSnapshot | undefined): Finding {
  const finding: Finding = { page, verdict: 'unreadable', failure: reading.kind, reason: reading.reason };

  if (reading.kind !== 'gone') return finding;

  return { ...finding, goneCount: (previous?.gone_count ?? 0) + 1 };
}
