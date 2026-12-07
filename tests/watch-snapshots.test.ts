import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { createFactExtractor, EXTRACTOR_VERSION } from '../src/lib/watch-facts';
import { loadSnapshots, saveReading } from '../src/lib/watch-snapshots';
import type { WatchedPage } from '../src/lib/watch-types';

const page: WatchedPage = { url: 'https://example.com/fees', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const extract = createFactExtractor({ currencies: [], countries: [], methods: [] });
const text = 'Fees are 4 % per transaction. '.repeat(10);

describe('saveReading', () => {
  it('records a baseline, then keeps changed_at while the page does not move', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, extract);
    const afterFirst = saveReading(root, {}, first, '2026-11-22');
    const second = compareReading(page, { ok: true, text }, afterFirst[page.url], extract);
    const afterSecond = saveReading(root, afterFirst, second, '2026-11-29');

    expect(afterSecond[page.url]).toMatchObject({ checked_at: '2026-11-29', changed_at: '2026-11-22' });
    expect(loadSnapshots(root)[page.url]?.hash).toBe(first.reading?.hash);
  });

  it('leaves the snapshot alone when a page cannot be read', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, extract);
    const saved = saveReading(root, {}, first, '2026-11-22');
    const failed = compareReading(page, { ok: false, kind: 'error', reason: 'HTTP 500' }, saved[page.url], extract);

    expect(saveReading(root, saved, failed, '2026-11-29')).toBe(saved);
  });

  it('stores facts and never the page text', () => {
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const first = compareReading(page, { ok: true, text }, undefined, extract);

    saveReading(root, {}, first, '2026-11-22');

    const file = readFileSync(join(root, 'data/watch/snapshots.json'), 'utf8');

    expect(JSON.parse(file)[page.url]).toMatchObject({ facts: ['4 %'], extractor: EXTRACTOR_VERSION });
    expect(file).not.toContain('per transaction');
    expect(file.endsWith('\n')).toBe(true);
  });
});
