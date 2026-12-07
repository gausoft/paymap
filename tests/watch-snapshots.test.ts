import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { loadCachedText, loadSnapshots, saveReading } from '../src/lib/watch-snapshots';
import type { WatchedPage } from '../src/lib/watch-types';

const page: WatchedPage = { url: 'https://example.com/fees', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const text = 'Fees are 4 % per transaction. '.repeat(10);

describe('saveReading', () => {
  it('records a baseline, then keeps changed_at while the page does not move', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, undefined);
    const afterFirst = saveReading(root, {}, first, '2026-11-22');
    const second = compareReading(page, { ok: true, text }, afterFirst[page.url], text);
    const afterSecond = saveReading(root, afterFirst, second, '2026-11-29');

    expect(afterSecond[page.url]).toMatchObject({ checked_at: '2026-11-29', changed_at: '2026-11-22' });
    expect(loadSnapshots(root)[page.url]?.hash).toBe(first.reading?.hash);
  });

  it('leaves the snapshot alone when a page cannot be read', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, undefined);
    const saved = saveReading(root, {}, first, '2026-11-22');
    const failed = compareReading(page, { ok: false, kind: 'error', reason: 'HTTP 500' }, saved[page.url], text);

    expect(saveReading(root, saved, failed, '2026-11-29')).toBe(saved);
  });

  it('finds the cached text only for the hash it was saved under', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, undefined);

    saveReading(root, {}, first, '2026-11-22');

    expect(loadCachedText(root, page.url, first.reading?.hash)).toBe(text);
    expect(loadCachedText(root, page.url, 'another-hash')).toBeUndefined();
    expect(readFileSync(join(root, 'data/watch/snapshots.json'), 'utf8').endsWith('\n')).toBe(true);
  });
});
