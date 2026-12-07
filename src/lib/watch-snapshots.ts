import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { hashText } from './watch-extract';
import type { Finding, SnapshotFile } from './watch-types';

const SNAPSHOT_FILE = 'data/watch/snapshots.json';
const TEXT_CACHE_DIR = '.cache/watch';
export const REPORT_FILE = '.cache/watch/last-report.md';
const CHANGED_FILE = '.cache/watch/changed-urls.json';

/** Committed hashes from the last run. Empty when the watch has never run. */
export function loadSnapshots(root: string): SnapshotFile {
  const path = join(root, SNAPSHOT_FILE);

  if (!existsSync(path)) return {};

  return JSON.parse(readFileSync(path, 'utf8')) as SnapshotFile;
}

/** Text behind a recorded hash, kept locally only (never committed). Missing when this machine never read it. */
export function loadCachedText(root: string, url: string, hash: string | undefined): string | undefined {
  if (hash === undefined) return undefined;

  const path = cachePath(root, url, hash);

  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

/** Records one reading: its text in the local cache, then its hash in the committed file. Returns the new snapshots. */
export function saveReading(root: string, previous: SnapshotFile, finding: Finding, today: string): SnapshotFile {
  const { page, verdict, reading } = finding;

  if (reading === undefined) return recordFailure(root, previous, finding);

  const before = previous[page.url];
  const next: SnapshotFile = {
    ...previous,
    [page.url]: {
      hash: reading.hash,
      checked_at: today,
      changed_at: verdict === 'unchanged' && before !== undefined ? before.changed_at : today,
    },
  };

  writeAtomically(cachePath(root, page.url, reading.hash), reading.text);
  writeAtomically(join(root, SNAPSHOT_FILE), `${JSON.stringify(sortKeys(next), null, 2)}\n`);

  return next;
}

/** A failed reading never touches the hash; it only keeps count of consecutive "gone" readings. */
function recordFailure(root: string, previous: SnapshotFile, { page, goneCount }: Finding): SnapshotFile {
  const before = previous[page.url];

  if (before === undefined || before.gone_count === goneCount) return previous;

  const { gone_count: _dropped, ...kept } = before;
  const next: SnapshotFile = { ...previous, [page.url]: goneCount === undefined ? kept : { ...kept, gone_count: goneCount } };

  writeAtomically(join(root, SNAPSHOT_FILE), `${JSON.stringify(sortKeys(next), null, 2)}\n`);

  return next;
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

function cachePath(root: string, url: string, hash: string): string {
  return join(root, TEXT_CACHE_DIR, `${hashText(url).slice(0, 16)}-${hash.slice(0, 16)}.txt`);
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
