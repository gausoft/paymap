import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { EXTRACTOR_VERSION } from './watch-facts';
import type { Finding, PageSnapshot, SnapshotFile } from './watch-types';

const SNAPSHOT_FILE = 'data/watch/snapshots.json';
export const REPORT_FILE = '.cache/watch/last-report.md';
const CHANGED_FILE = '.cache/watch/changed-urls.json';

/** Committed hashes from the last run. Empty when the watch has never run. */
export function loadSnapshots(root: string): SnapshotFile {
  const path = join(root, SNAPSHOT_FILE);

  if (!existsSync(path)) return {};

  return JSON.parse(readFileSync(path, 'utf8')) as SnapshotFile;
}

/** Records one reading in the committed file: hash and facts, never the page text. Returns the new snapshots. */
export function saveReading(root: string, previous: SnapshotFile, finding: Finding, today: string): SnapshotFile {
  const { page, verdict, reading, notModified } = finding;

  if (reading === undefined) return recordFailure(root, previous, finding, today);

  const before = previous[page.url];
  const fullReadAt = notModified === true ? before?.full_read_at : today;

  return store(root, {
    ...previous,
    [page.url]: {
      hash: reading.hash,
      extractor: EXTRACTOR_VERSION,
      facts: reading.facts,
      ...(reading.validators?.etag === undefined ? {} : { etag: reading.validators.etag }),
      ...(reading.validators?.last_modified === undefined ? {} : { last_modified: reading.validators.last_modified }),
      ...(fullReadAt === undefined ? {} : { full_read_at: fullReadAt }),
      checked_at: today,
      changed_at: verdict === 'unchanged' && before !== undefined ? before.changed_at : today,
    },
  });
}

/**
 * A failed reading never touches the hash or the facts; it only keeps count of consecutive "gone" readings.
 * A URL never read has no entry yet: it gets a bare one, so a new citation that is already gone still reaches
 * the two-readings rule. The bare entry has no facts, so the first real reading is a baseline.
 */
function recordFailure(root: string, previous: SnapshotFile, { page, goneCount }: Finding, today: string): SnapshotFile {
  const before = previous[page.url] ?? (goneCount === undefined ? undefined : { hash: '', checked_at: today, changed_at: today });

  if (before === undefined || (previous[page.url] !== undefined && before.gone_count === goneCount)) return previous;

  const entry: PageSnapshot = { ...before };

  delete entry.gone_count;

  if (goneCount !== undefined) entry.gone_count = goneCount;

  return store(root, { ...previous, [page.url]: entry });
}

function store(root: string, snapshots: SnapshotFile): SnapshotFile {
  writeAtomically(join(root, SNAPSHOT_FILE), `${JSON.stringify(sortKeys(snapshots), null, 2)}\n`);

  return snapshots;
}

/** Keeps the last report on disk: a change is recorded as seen, so the report must not depend on the terminal. */
export function saveReport(root: string, report: string): void {
  writeAtomically(join(root, REPORT_FILE), report);
}

/** URLs reported as changed by the last run, for the archiving command. */
export function saveChangedUrls(root: string, urls: string[]): void {
  writeAtomically(join(root, CHANGED_FILE), `${JSON.stringify(urls, null, 2)}\n`);
}

export function loadChangedUrls(root: string): string[] {
  const path = join(root, CHANGED_FILE);

  return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as string[]) : [];
}

/** Write to a neighbour file then rename, so a crash never leaves a half-written file. */
function writeAtomically(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });

  const temporary = `${path}.tmp`;

  writeFileSync(temporary, content);
  renameSync(temporary, path);
}

function sortKeys(snapshots: SnapshotFile): SnapshotFile {
  return Object.fromEntries(Object.entries(snapshots).sort(([a], [b]) => a.localeCompare(b)));
}
