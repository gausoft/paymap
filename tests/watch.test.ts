import { describe, expect, it } from 'vitest';

import { compareReading } from '../src/lib/watch-compare';
import { diffText } from '../src/lib/watch-diff';
import { extractText, hashText } from '../src/lib/watch-extract';
import { isAllowedByRobots } from '../src/lib/watch-robots';
import { isPublicHttpsUrl } from '../src/lib/watch-url';
import type { WatchedPage } from '../src/lib/watch-types';

const page: WatchedPage = { url: 'https://example.com/pricing', cited_by: ['acme/fees'], observed_at: '2026-11-04' };
const body = 'Fees are 4 % per transaction. '.repeat(10);

describe('extractText', () => {
  it('drops menus, scripts and markup, and keeps one block per line', () => {
    const html = `<html><head><title>x</title></head><body><nav>Menu</nav><script>var a=1</script>
      <h1>Pricing</h1><p>Fees&nbsp;are 4&nbsp;%</p><footer>© 2026</footer></body></html>`;

    expect(extractText(html)).toBe('Pricing\nFees are 4 %');
  });
});

describe('diffText', () => {
  it('lists the lines that appeared and disappeared', () => {
    expect(diffText('a\nb', 'b\nc')).toEqual({ added: ['c'], removed: ['a'] });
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
  const snapshot = { hash: hashText(body), checked_at: '2026-11-04', changed_at: '2026-11-04' };

  it('records a baseline on the first reading', () => {
    expect(compareReading(page, { ok: true, text: body }, undefined, undefined).verdict).toBe('baseline');
  });

  it('reports an unchanged page', () => {
    expect(compareReading(page, { ok: true, text: body }, snapshot, body).verdict).toBe('unchanged');
  });

  it('reports a changed page with its diff', () => {
    const next = body.replace('4 %', '5 %');
    const finding = compareReading(page, { ok: true, text: next }, snapshot, body);

    expect(finding.verdict).toBe('changed');
    expect(finding.diff?.added).toEqual([next]);
  });

  it('keeps an unreadable page apart from a changed one', () => {
    const finding = compareReading(page, { ok: false, reason: 'HTTP 404' }, snapshot, body);

    expect(finding).toMatchObject({ verdict: 'unreadable', reason: 'HTTP 404' });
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
