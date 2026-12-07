import { describe, expect, it } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { createFactExtractor, EXTRACTOR_VERSION } from '../src/lib/watch-facts';
import { extractText, hashText } from '../src/lib/watch-extract';
import { isAllowedByRobots } from '../src/lib/watch-robots';
import { isPublicAddress } from '../src/lib/watch-dns';
import { isPublicHttpsUrl } from '../src/lib/watch-url';
import type { PageSnapshot, WatchedPage } from '../src/lib/watch-types';

const page: WatchedPage = { url: 'https://example.com/pricing', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const body = 'Fees are 4 % per transaction. '.repeat(10);

describe('extractText', () => {
  it('drops menus, scripts and markup, and keeps one block per line', () => {
    const html = `<html><head><title>x</title></head><body><nav>Menu</nav><script>var a=1</script>
      <h1>Pricing</h1><p>Fees&nbsp;are 4&nbsp;%</p><footer>© 2026</footer></body></html>`;

    expect(extractText(html)).toBe('Pricing\nFees are 4 %');
  });
});

describe('isAllowedByRobots', () => {
  const robots = 'User-agent: *\nDisallow: /private\nAllow: /private/open';

  it('applies the longest matching rule', () => {
    expect(isAllowedByRobots(robots, '/pricing')).toBe(true);
    expect(isAllowedByRobots(robots, '/private/x')).toBe(false);
    expect(isAllowedByRobots(robots, '/private/open/x')).toBe(true);
  });

  it('allows everything when nothing matches', () => {
    expect(isAllowedByRobots('', '/anything')).toBe(true);
  });
});

describe('compareReading', () => {
  const extract = createFactExtractor({ currencies: ['XOF'], countries: [], methods: [] });
  const snapshot: PageSnapshot = { hash: hashText(body), extractor: EXTRACTOR_VERSION, facts: ['4 %'], checked_at: '2026-11-04', changed_at: '2026-11-04' };

  it('records a baseline on the first reading', () => {
    expect(compareReading(page, { ok: true, text: body }, undefined, extract).verdict).toBe('baseline');
  });

  it('reports an unchanged page', () => {
    expect(compareReading(page, { ok: true, text: body }, snapshot, extract)).toMatchObject({ verdict: 'unchanged', textOnly: false });
  });

  it('reports a changed page with the facts added and removed', () => {
    const finding = compareReading(page, { ok: true, text: body.replaceAll('4 %', '5 %') }, snapshot, extract);

    expect(finding.verdict).toBe('changed');
    expect(finding.diff).toEqual({ added: ['5 %'], removed: ['4 %'] });
  });

  it('keeps a text change without a fact change unchanged, and says so', () => {
    const finding = compareReading(page, { ok: true, text: `New banner. ${body}` }, snapshot, extract);

    expect(finding).toMatchObject({ verdict: 'unchanged', textOnly: true });
  });

  it('re-baselines silently when the extractor version differs, never reporting a change', () => {
    const next = { ok: true as const, text: body.replaceAll('4 %', '5 %') };
    const older = { ...snapshot, extractor: EXTRACTOR_VERSION - 1 };
    const legacy: PageSnapshot = { hash: snapshot.hash, facts: ['4 %'], checked_at: '2026-11-22', changed_at: '2026-11-22' };

    expect(compareReading(page, next, older, extract)).toMatchObject({ verdict: 'baseline' });
    expect(compareReading(page, next, legacy, extract).verdict).toBe('baseline');
  });

  it('keeps an unreadable page apart from a changed one', () => {
    const finding = compareReading(page, { ok: false, kind: 'error', reason: 'HTTP 500' }, snapshot, extract);

    expect(finding).toMatchObject({ verdict: 'unreadable', failure: 'error', reason: 'HTTP 500' });
  });

  it('tracks a document by the fingerprint of its bytes', () => {
    const reading = { ok: true as const, text: 'binary document (application/pdf), 10 bytes', document: 'a'.repeat(64) };
    const baseline = compareReading(page, reading, undefined, extract);
    const stored = { ...snapshot, facts: baseline.reading?.facts ?? [] };
    const moved = compareReading(page, { ...reading, document: 'b'.repeat(64) }, stored, extract);

    expect(moved.verdict).toBe('changed');
  });
});

describe('compareReading, pages that turn into stubs', () => {
  const rich = createFactExtractor({ currencies: ['XOF'], countries: [], methods: [] });
  const priced = ['1 %', '2 %', '3 %', '4 %', '5 %'];
  const before: PageSnapshot = { hash: 'old', extractor: EXTRACTOR_VERSION, facts: priced, checked_at: '2026-11-22', changed_at: '2026-11-22' };
  const stub = { ok: true as const, text: `Please wait while we check your browser before you can continue. ${'We will be right with you. '.repeat(10)}` };

  it('never takes a page whose facts vanished for a change, nor records it', () => {
    const finding = compareReading(page, stub, before, rich);

    expect(finding).toMatchObject({ verdict: 'unreadable', failure: 'needs-script' });
    expect(finding.reading).toBeUndefined();
  });

  it('keeps a page that lost a few facts as a normal change', () => {
    const text = 'Rates are 1 %, 2 % and 3 % and nothing else. '.repeat(5);

    expect(compareReading(page, { ok: true, text }, before, rich).verdict).toBe('changed');
  });

  it('does not make every page without numbers unreadable', () => {
    const empty: PageSnapshot = { ...before, facts: [] };

    expect(compareReading(page, stub, undefined, rich).verdict).toBe('baseline');
    expect(compareReading(page, stub, empty, rich).verdict).toBe('unchanged');
  });

  it('treats facts appearing on a page that had none as a baseline refresh, not a change', () => {
    const empty: PageSnapshot = { ...before, facts: [] };
    const finding = compareReading(page, { ok: true, text: body }, empty, rich);

    expect(finding.verdict).toBe('baseline');
    expect(finding.reading?.facts).toEqual(['4 %']);
  });

  it('refuses a page with more facts than a pricing page can have', () => {
    const lines = Array.from({ length: 600 }, (_, i) => `${i + 1} %`).join('\n');

    expect(compareReading(page, { ok: true, text: lines }, before, rich)).toMatchObject({ verdict: 'unreadable', failure: 'error' });
  });
});

describe('isPublicHttpsUrl', () => {
  it('accepts a named https host', () => {
    expect(isPublicHttpsUrl(new URL('https://docs.example.com/a'))).toBe(true);
  });

  it('refuses http, IP literals and internal names', () => {
    for (const bad of ['http://example.com', 'https://127.0.0.1/x', 'https://[::1]/x', 'https://localhost/x', 'https://db.internal/x', 'https://intranet/x']) {
      expect(isPublicHttpsUrl(new URL(bad))).toBe(false);
    }
  });
});

describe('isPublicAddress', () => {
  it('refuses private, loopback, link-local and metadata addresses', () => {
    for (const bad of ['127.0.0.1', '10.1.2.3', '192.168.0.9', '172.20.0.1', '169.254.169.254', '100.64.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:10.0.0.1', '2002:7f00:1::1', 'ff02::1', 'fec0::1']) {
      expect(isPublicAddress(bad)).toBe(false);
    }
  });

  it('accepts public addresses', () => {
    expect(isPublicAddress('8.8.8.8')).toBe(true);
    expect(isPublicAddress('2606:4700::1111')).toBe(true);
  });

  it('treats a trailing dot as the same host', () => {
    expect(isPublicHttpsUrl(new URL('https://localhost./x'))).toBe(false);
  });
});

describe('robots extras', () => {
  it('supports wildcards and end anchors', () => {
    expect(isAllowedByRobots('User-agent: *\nDisallow: /*.pdf$', '/a/b.pdf')).toBe(false);
    expect(isAllowedByRobots('User-agent: *\nDisallow: /*.pdf$', '/a/b.pdf?x=1')).toBe(true);
  });

  it('matches several wildcards without blowing up', () => {
    const rule = `User-agent: *\nDisallow: /${'*a'.repeat(40)}b`;

    expect(isAllowedByRobots(rule, `/${'a'.repeat(5000)}`)).toBe(true);
    expect(isAllowedByRobots('User-agent: *\nDisallow: /a*b*c', '/a-b-c')).toBe(false);
    expect(isAllowedByRobots('User-agent: *\nDisallow: /a*b*c$', '/a-b-c-d')).toBe(true);
  });

  it('lets allow win a tie and prefers the group naming us', () => {
    expect(isAllowedByRobots('User-agent: *\nAllow: /a\nDisallow: /a', '/a')).toBe(true);
    expect(isAllowedByRobots('User-agent: PayMapSourceWatch\nDisallow: /\nUser-agent: *\nAllow: /', '/x')).toBe(false);
  });
});

describe('extractText edge cases', () => {
  it('keeps a "less than" sign that is not a tag, and French entities', () => {
    const text = extractText('<p>Frais &lt; 5 000 F et > 10 000 F, tarif &eacute;t&eacute;</p>');

    expect(text).toBe('Frais < 5 000 F et > 10 000 F, tarif été');
  });

  it('keeps the content of a page wrapped in a form', () => {
    expect(extractText('<form><p>Fee 4 %</p></form>')).toBe('Fee 4 %');
  });
});
