import { diffText } from './watch-diff';
import { hashText } from './watch-extract';
import type { Failure, Finding, PageReading, PageSnapshot, WatchedPage } from './watch-types';

/** Compares one fresh reading with what was recorded last time. */
export function compareReading(
  page: WatchedPage,
  reading: PageReading,
  previous: PageSnapshot | undefined,
  previousText: string | undefined,
): Finding {
  if (!reading.ok) return unreadable(page, reading, previous);

  const hash = hashText(reading.text);
  const fresh = { hash, text: reading.text };

  if (previous === undefined) return { page, verdict: 'baseline', reading: fresh };
  if (previous.hash === hash) return { page, verdict: 'unchanged', reading: fresh };

  if (previousText === undefined) return { page, verdict: 'changed', reading: fresh };

  return { page, verdict: 'changed', diff: diffText(previousText, reading.text), reading: fresh };
}

/** A page that could not be read. "Gone" counts consecutive sightings: one 404 can be a deploy in progress. */
function unreadable(page: WatchedPage, reading: Failure, previous: PageSnapshot | undefined): Finding {
  const finding: Finding = { page, verdict: 'unreadable', failure: reading.kind, reason: reading.reason };

  if (reading.kind !== 'gone') return finding;

  return { ...finding, goneCount: (previous?.gone_count ?? 0) + 1 };
}
