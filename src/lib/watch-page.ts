import { compareReading } from './watch-compare';
import { diffFacts } from './watch-facts-diff';
import { EXTRACTOR_VERSION } from './watch-facts';
import type { InspectContext } from './watch-page-types';
import type { Finding, PageSnapshot, Validators } from './watch-types';

/** A 304 is trusted for this many days after the last full reading, then the page is read in full again. */
export const FULL_READ_EVERY_DAYS = 7;

const DAY_MS = 86_400_000;

/**
 * Reads a page and compares it. A change is reported only if a second reading, after a pause, shows
 * the same facts: a page serving two versions, or a half-deployed one, is not a change.
 * Confirmations are limited per run: past the limit a change is left for the next run, unreported.
 */
export async function inspectPage(context: InspectContext): Promise<Finding> {
  const { page, previous, extract, today, read, pause, budget } = context;
  const first = compareReading(page, await read(page.url, validatorsOf(previous, today)), previous, extract);

  if (first.verdict !== 'changed') return first;

  if (budget.remaining <= 0) return { page, verdict: 'unchanged', unconfirmed: true, deferred: true };

  budget.remaining -= 1;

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
 * Validators are sent only when the snapshot is comparable with a fresh reading and was fully read recently.
 * A 304 would otherwise keep facts written by an older extractor, or a page read a year ago, alive.
 * The confirming reading never sends them.
 */
function validatorsOf(previous: PageSnapshot | undefined, today: string): Validators {
  if (previous?.facts === undefined || (previous.extractor ?? 0) !== EXTRACTOR_VERSION) return {};
  if (previous.full_read_at === undefined || daysBetween(previous.full_read_at, today) >= FULL_READ_EVERY_DAYS) return {};

  return {
    ...(previous.etag === undefined ? {} : { etag: previous.etag }),
    ...(previous.last_modified === undefined ? {} : { last_modified: previous.last_modified }),
  };
}

function daysBetween(from: string, to: string): number {
  const days = (Date.parse(to) - Date.parse(from)) / DAY_MS;

  return Number.isNaN(days) ? Number.POSITIVE_INFINITY : days;
}
