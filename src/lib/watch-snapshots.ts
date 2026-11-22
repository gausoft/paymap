import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { hashText } from './watch-extract';
import type { Finding, SnapshotFile } from './watch-types';

const SNAPSHOT_FILE = 'data/watch/snapshots.json';
const TEXT_CACHE_DIR = '.cache/watch';

/** Committed hashes from the last run. Empty when the watch has never run. */
export function loadSnapshots(root: string): SnapshotFile {
  const path = join(root, SNAPSHOT_FILE);

  if (!existsSync(path)) return {};

  return JSON.parse(readFileSync(path, 'utf8')) as SnapshotFile;
}

/** Text of the previous reading, kept locally only (never committed). */
export function loadCachedText(root: string, url: string): string | undefined {
  const path = cachePath(root, url);

  return existsSync(path) ? readFileSync(path, 'utf8') : undefined;
}

/** Records this run: hashes in the committed file, texts in the local cache. */
export function saveRun(root: string, previous: SnapshotFile, findings: Finding[], today: string): SnapshotFile {
  const next: SnapshotFile = { ...previous };

  for (const { page, verdict, reading } of findings) {
    if (reading === undefined) continue;

    const before = previous[page.url];

    next[page.url] = {
      hash: reading.hash,
      checked_at: today,
      changed_at: verdict === 'unchanged' && before !== undefined ? before.changed_at : today,
    };

    writeText(cachePath(root, page.url), reading.text);
  }

  writeText(join(root, SNAPSHOT_FILE), `${JSON.stringify(sortKeys(next), null, 2)}\n`);

  return next;
}

function cachePath(root: string, url: string): string {
  return join(root, TEXT_CACHE_DIR, `${hashText(url).slice(0, 24)}.txt`);
}

function writeText(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}

function sortKeys(snapshots: SnapshotFile): SnapshotFile {
  return Object.fromEntries(Object.entries(snapshots).sort(([a], [b]) => a.localeCompare(b)));
}
