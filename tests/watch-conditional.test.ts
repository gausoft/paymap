import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { createFactExtractor, EXTRACTOR_VERSION } from '../src/lib/watch-facts';
import { inspectPage } from '../src/lib/watch-page';
import type { InspectContext } from '../src/lib/watch-page-types';
import { saveReading } from '../src/lib/watch-snapshots';
import { removeTempRoots, tempRoot } from './support/temp-root';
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
  full_read_at: '2026-12-04',
  checked_at: '2026-11-22',
  changed_at: '2026-11-01',
};

afterEach(() => {
  vi.unstubAllGlobals();
  removeTempRoots();
});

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
    const root = tempRoot();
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

  const run = (read: InspectContext['read'], previous: PageSnapshot, today = '2026-12-07'): Promise<unknown> =>
    inspectPage({ page, previous, extract, today, read, pause: async () => undefined, budget: { remaining: 5 } });

  it('asks conditionally the first time only, and never when the extractor changed', async () => {
    const read = vi.fn(async (): Promise<PageReading> => ({ ok: true, notModified: true }));

    await run(read, snapshot);
    expect(read).toHaveBeenLastCalledWith(page.url, { etag: '"v1"', last_modified: 'Mon, 01 Dec 2026 10:00:00 GMT' });

    await run(read, { ...snapshot, extractor: EXTRACTOR_VERSION - 1 });
    expect(read).toHaveBeenLastCalledWith(page.url, {});
  });

  it('reads in full again once the last full reading is a week old, or was never recorded', async () => {
    const read = vi.fn(async (): Promise<PageReading> => ({ ok: true, notModified: true }));

    await run(read, snapshot, '2026-12-10');
    expect(read).toHaveBeenLastCalledWith(page.url, { etag: '"v1"', last_modified: 'Mon, 01 Dec 2026 10:00:00 GMT' });

    await run(read, snapshot, '2026-12-11');
    expect(read).toHaveBeenLastCalledWith(page.url, {});

    const never: PageSnapshot = { ...snapshot };

    delete never.full_read_at;
    await run(read, never);
    expect(read).toHaveBeenLastCalledWith(page.url, {});
  });

  it('keeps the date of the last full reading through a 304, and renews it on a 200', () => {
    const root = tempRoot();
    const kept = saveReading(root, { [page.url]: snapshot }, compareReading(page, { ok: true, notModified: true }, snapshot, extract), '2026-12-07');
    const text = 'Card payments cost 2.9 % per transaction for merchants. '.repeat(5);
    const renewed = saveReading(root, kept, compareReading(page, { ok: true, text }, kept[page.url], extract), '2026-12-08');

    expect(kept[page.url]?.full_read_at).toBe('2026-12-04');
    expect(renewed[page.url]?.full_read_at).toBe('2026-12-08');
  });

  it('sends the validators to the origin of the page only, never after a redirect elsewhere', async () => {
    const seen: Array<{ url: string; headers: Record<string, string> }> = [];

    vi.stubGlobal('fetch', async (input: URL | string, init?: { headers?: Record<string, string> }) => {
      if (String(input).endsWith('/robots.txt')) return new Response('', { status: 404 });

      seen.push({ url: String(input), headers: init?.headers ?? {} });

      return seen.length === 1 ? new Response(null, { status: 302, headers: { location: 'https://other.example.net/p' } }) : new Response(html, { headers: { 'content-type': 'text/html' } });
    });

    await readPage('https://c.example.com/p', { etag: '"v1"' });

    expect(seen[0]?.headers).toHaveProperty('if-none-match');
    expect(seen[1]?.url).toBe('https://other.example.net/p');
    expect(seen[1]?.headers).not.toHaveProperty('if-none-match');
  });

  it('reads the confirming reading without validators', async () => {
    const read = vi.fn(async (): Promise<PageReading> => ({ ok: true, text: 'Card payments now cost 3.5 % per transaction for merchants.' }));
    const finding = await run(read, snapshot);

    expect(finding).toMatchObject({ verdict: 'changed' });
    expect(read.mock.calls[1]).toEqual([page.url]);
  });
});
