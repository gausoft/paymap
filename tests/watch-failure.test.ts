import { afterEach, describe, expect, it, vi } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { isChallengeBody, failureForStatus } from '../src/lib/watch-failure';
import { loadSnapshots, saveReading } from '../src/lib/watch-snapshots';
import { createFactExtractor } from '../src/lib/watch-facts';
import { renderReport } from '../src/lib/watch-report';
import { removeTempRoots, tempRoot } from './support/temp-root';
import type { Failure, PageSnapshot, WatchedPage } from '../src/lib/watch-types';

vi.mock('../src/lib/watch-dns', () => ({ resolvesToPublicAddress: async () => true, isPublicAddress: () => true }));

const { readPage } = await import('../src/lib/watch-fetch');

const extract = createFactExtractor({ currencies: [], countries: [], methods: [] });
const page: WatchedPage = { url: 'https://example.com/fees', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const article = '<html><body><h1>Pricing</h1>' + '<p>Card payments cost 2.9 % per transaction for merchants.</p>'.repeat(8) + '</body></html>';
const challengePage = '<html><head><title>Just a moment...</title></head><body><div id="challenge-form">Please wait</div></body></html>';

/** Answers robots.txt with 404 and every other URL with the given response. */
function serve(status: number, body: string, headers: Record<string, string> = { 'content-type': 'text/html' }): void {
  vi.stubGlobal('fetch', async (input: URL | string) => {
    if (String(input).endsWith('/robots.txt')) return new Response('', { status: 404 });

    return new Response(body, { status, headers });
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  removeTempRoots();
});

describe('failure classification', () => {
  it('maps HTTP statuses', () => {
    expect(failureForStatus(403).kind).toBe('blocked');
    expect(failureForStatus(429).kind).toBe('blocked');
    expect(failureForStatus(404).kind).toBe('gone');
    expect(failureForStatus(410).kind).toBe('gone');
    expect(failureForStatus(503).kind).toBe('error');
  });

  it('reads a normal page', async () => {
    serve(200, article);

    expect(await readPage('https://ok.example.com/a')).toMatchObject({ ok: true });
  });

  it('classifies a 403 as blocked and a 404 as gone', async () => {
    serve(403, 'no');
    expect(await readPage('https://a.example.com/a')).toMatchObject({ ok: false, kind: 'blocked' });

    serve(404, 'no');
    expect(await readPage('https://b.example.com/a')).toMatchObject({ ok: false, kind: 'gone' });
  });

  it('classifies a challenge served with status 200 as blocked', async () => {
    serve(200, challengePage);

    expect(await readPage('https://c.example.com/a')).toMatchObject({ ok: false, kind: 'blocked' });
  });

  it('classifies the cf-mitigated header as blocked even with a long body', async () => {
    serve(200, article, { 'content-type': 'text/html', 'cf-mitigated': 'challenge' });

    expect(await readPage('https://d.example.com/a')).toMatchObject({ ok: false, kind: 'blocked' });
  });

  it('does not take a long page that loads a challenge script for a challenge', () => {
    const html = `${article}<script src="/cdn-cgi/challenge-platform/h/g/scripts/main.js" id="cf_chl_opt"></script>`;

    expect(isChallengeBody(html, 'x'.repeat(4000))).toBe(false);
  });

  it('classifies a nearly empty page as needing script', async () => {
    serve(200, '<html><body><div id="root"></div></body></html>');

    expect(await readPage('https://e.example.com/a')).toMatchObject({ ok: false, kind: 'needs-script' });
  });

  it('classifies a robots.txt refusal', async () => {
    vi.stubGlobal('fetch', async (input: URL | string) =>
      String(input).endsWith('/robots.txt') ? new Response('User-agent: *\nDisallow: /', { status: 200 }) : new Response(article),
    );

    expect(await readPage('https://f.example.com/a')).toMatchObject({ ok: false, kind: 'robots' });
  });

  it('refuses an oversized page as an error, not as content', async () => {
    serve(200, `<html><body>${'<p>Fee 3 % per payment, really.</p>'.repeat(20_000)}</body></html>`);

    expect(await readPage('https://h.example.com/a')).toMatchObject({ ok: false, kind: 'error' });
  });

  it('classifies a network error as error', async () => {
    vi.stubGlobal('fetch', async () => {
      throw new TypeError('fetch failed');
    });

    expect(await readPage('https://g.example.com/a')).toMatchObject({ ok: false, kind: 'error' });
  });
});

describe('gone needs two consecutive readings', () => {
  const gone: Failure = { ok: false, kind: 'gone', reason: 'HTTP 404' };
  const snapshot: PageSnapshot = { hash: 'h', checked_at: '2026-11-22', changed_at: '2026-11-22' };

  it('counts sightings in the snapshot and resets on any other reading', () => {
    const root = tempRoot();
    const first = compareReading(page, gone, snapshot, extract);
    const afterFirst = saveReading(root, { [page.url]: snapshot }, first, '2026-11-29');
    const second = compareReading(page, gone, afterFirst[page.url], extract);

    expect(first.goneCount).toBe(1);
    expect(afterFirst[page.url]?.gone_count).toBe(1);
    expect(second.goneCount).toBe(2);

    const blocked = compareReading(page, { ok: false, kind: 'blocked', reason: 'HTTP 403' }, afterFirst[page.url], extract);
    const reset = saveReading(root, afterFirst, blocked, '2026-12-03');

    expect(reset[page.url]?.gone_count).toBeUndefined();
    expect(loadSnapshots(root)[page.url]?.hash).toBe('h');
  });

  it('counts a newly cited URL that is gone from its very first reading', () => {
    const root = tempRoot();
    const first = compareReading(page, gone, undefined, extract);
    const afterFirst = saveReading(root, {}, first, '2026-12-07');
    const second = compareReading(page, gone, afterFirst[page.url], extract);

    expect(afterFirst[page.url]).toMatchObject({ gone_count: 1, hash: '' });
    expect(second.goneCount).toBe(2);
    expect(loadSnapshots(root)[page.url]?.gone_count).toBe(1);
  });

  it('treats the first real reading of such a URL as a baseline', () => {
    const entry: PageSnapshot = { hash: '', checked_at: '2026-12-07', changed_at: '2026-12-07', gone_count: 1 };
    const finding = compareReading(page, { ok: true, text: 'Fees are 4 % per transaction. '.repeat(10) }, entry, extract);

    expect(finding.verdict).toBe('baseline');
  });

  it('reports a gone page only from the second sighting, and counts both as unreadable', () => {
    const once = compareReading(page, gone, snapshot, extract);
    const twice = compareReading(page, gone, { ...snapshot, gone_count: 1 }, extract);

    expect(renderReport([once], '2026-12-07')).not.toContain(page.url);
    expect(renderReport([once], '2026-12-07')).toContain('gone 1 (1 first sighting)');
    expect(renderReport([twice], '2026-12-07')).toContain('## unreadable: gone');
    expect(renderReport([twice], '2026-12-07').split('\n')[2]).toBe('changed: 0 · unreadable: 1 · baseline: 0 · unchanged: 0');
  });
});
