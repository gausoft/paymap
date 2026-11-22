import { diffText } from './watch-diff';
import { hashText } from './watch-extract';
import type { Finding, PageReading, PageSnapshot, WatchedPage } from './watch-types';

/** Compares one fresh reading with what was recorded last time. */
export function compareReading(
  page: WatchedPage,
  reading: PageReading,
  previous: PageSnapshot | undefined,
  previousText: string | undefined,
): Finding {
  if (!reading.ok) return { page, verdict: 'unreadable', reason: reading.reason };

  const hash = hashText(reading.text);
  const fresh = { hash, text: reading.text };

  if (previous === undefined) return { page, verdict: 'baseline', reading: fresh };
  if (previous.hash === hash) return { page, verdict: 'unchanged', reading: fresh };

  if (previousText === undefined) return { page, verdict: 'changed', reading: fresh };

  return { page, verdict: 'changed', diff: diffText(previousText, reading.text), reading: fresh };
}
