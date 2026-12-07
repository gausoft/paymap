import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { createFactExtractor, EXTRACTOR_VERSION } from '../src/lib/watch-facts';
import { inspectPage } from '../src/lib/watch-page';
import { saveReading } from '../src/lib/watch-snapshots';
import type { PageReading, PageSnapshot, WatchedPage } from '../src/lib/watch-types';

vi.mock('../src/lib/watch-dns', () => ({ resolvesToPublicAddress: async () => true, isPublicAddress: () => true }));

const { readPage } = await import('../src/lib/watch-fetch');

const page: WatchedPage = { url: 'https://example.com/pricing', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const extract = createFactExtractor({ currencies: ['XOF'], countries: [], methods: [] });
const html = `<html><body><h1>Pricing</h1>${'<p>Card payments cost 2.9 % per transaction for merchants.</p>'.repeat(8)}</body></html>`;
const snapshot: PageSnapshot = {
  hash: 'h',
  extractor: EXTRACTOR_VERSION,
  facts: ['2.9 %'],
  etag: '"v1"',
  last_modified: 'Mon, 01 Dec 2026 10:00:00 GMT',
  checked_at: '2026-11-22',
  changed_at: '2026-11-01',
};

afterEach(() => vi.unstubAllGlobals());

/** Records the headers of each page request; answers robots.txt with 404. */
function server(answer: () => Response): { seen: Array<Record<string, string>> } {
  const seen: Array<Record<string, string>> = [];

  vi.stubGlobal('fetch', async (input: URL | string, init?: { headers?: Record<string, string> }) => {
    if (String(input).endsWith('/robots.txt')) return new Response('', { status: 404 });

    seen.push(init?.headers ?? {});

    return answer();
  });

  return { seen };
}

describe('conditional requests', () => {
  it('sends the validators and understands a 304', async () => {
    const { seen } = server(() => new Response(null, { status: 304 }));
    const reading = await readPage('https://a.example.com/p', { etag: '"v1"', last_modified: 'Mon, 01 Dec 2026 10:00:00 GMT' });

    expect(reading).toEqual({ ok: true, notModified: true });
    expect(seen[0]).toMatchObject({ 'if-none-match': '"v1"', 'if-modified-since': 'Mon, 01 Dec 2026 10:00:00 GMT' });
  });

  it('sends nothing conditional without validators, and keeps what a 200 says', async () => {
    const { seen } = server(() => new Response(html, { headers: { 'content-type': 'text/html', etag: '"v2"', 'last-modified': 'Tue, 02 Dec 2026 10:00:00 GMT' } }));
    const reading = await readPage('https://b.example.com/p');

    expect(seen[0]).not.toHaveProperty('if-none-match');
    expect(reading).toMatchObject({ ok: true, validators: { etag: '"v2"', last_modified: 'Tue, 02 Dec 2026 10:00:00 GMT' } });
  });

  it('treats a 304 as unchanged and keeps the recorded facts and dates', () => {
    const finding = compareReading(page, { ok: true, notModified: true }, snapshot, extract);
    const root = mkdtempSync(join(tmpdir(), 'watch-'));
    const saved = saveReading(root, { [page.url]: snapshot }, finding, '2026-12-07');

    expect(finding).toMatchObject({ verdict: 'unchanged', textOnly: false });
    expect(saved[page.url]).toMatchObject({ facts: ['2.9 %'], etag: '"v1"', checked_at: '2026-12-07', changed_at: '2026-11-01' });
    expect(JSON.parse(readFileSync(join(root, 'data/watch/snapshots.json'), 'utf8'))[page.url].hash).toBe('h');
  });

  it('trusts the facts, not the validators, when the server answers 200', () => {
    const reading: PageReading = { ok: true, text: 'Card payments now cost 3.5 % per transaction for merchants.', validators: { etag: '"v3"' } };
    const finding = compareReading(page, reading, snapshot, extract);

    expect(finding).toMatchObject({ verdict: 'changed', diff: { added: ['3.5 %'], removed: ['2.9 %'] } });
  });

  it('asks conditionally the first time only, and never when the extractor changed', async () => {
    const read = vi.fn(async (): Promise<PageReading> => ({ ok: true, notModified: true }));

    await inspectPage({ page, previous: snapshot, extract, read, pause: async () => undefined });
    expect(read).toHaveBeenLastCalledWith(page.url, { etag: '"v1"', last_modified: 'Mon, 01 Dec 2026 10:00:00 GMT' });

    await inspectPage({ page, previous: { ...snapshot, extractor: EXTRACTOR_VERSION - 1 }, extract, read, pause: async () => undefined });
    expect(read).toHaveBeenLastCalledWith(page.url, {});
  });

  it('reads the confirming reading without validators', async () => {
    const read = vi.fn(async (): Promise<PageReading> => ({ ok: true, text: 'Card payments now cost 3.5 % per transaction for merchants.' }));
    const finding = await inspectPage({ page, previous: snapshot, extract, read, pause: async () => undefined });

    expect(finding.verdict).toBe('changed');
    expect(read.mock.calls[1]).toEqual([page.url]);
  });
});
