import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cleanTerm, reportSearch } from '../src/lib/analytics';
import { SEARCH_PAUSE_MS } from '../src/lib/analytics-config';
import { reportCatalogueChange } from '../src/lib/analytics-filters';
import { classifyLink } from '../src/lib/analytics-links';
import type { CatalogueQuery } from '../src/lib/catalogue-types';

const ORIGIN = 'https://paymap.africa';
const QUERY: CatalogueQuery = { family: null, text: '', sort: 'name', wishes: [], profile: 'company' };

const track = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('window', { umami: { track } });
});

afterEach(() => {
  track.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('cleanTerm', () => {
  it('lowers the case and collapses spaces', () => {
    expect(cleanTerm('  Wave   Sénégal ')).toBe('wave sénégal');
  });

  it('drops what looks personal or too short', () => {
    expect(cleanTerm('someone@example.com')).toBeNull();
    expect(cleanTerm('+228 90 12 34 56')).toBeNull();
    expect(cleanTerm('a')).toBeNull();
  });

  it('cuts a long query short', () => {
    expect(cleanTerm('x'.repeat(200))).toHaveLength(60);
  });
});

describe('reportSearch', () => {
  it('counts a search once the visitor pauses, not on each keystroke', () => {
    reportSearch('wa', 5, 'window');
    reportSearch('wav', 4, 'window');
    reportSearch('wave', 3, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('search', { term: 'wave', results: 3, place: 'window' });
  });

  it('reports a search without answer as missing from the directory', () => {
    reportSearch('mynewpsp', 0, 'catalogue');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledWith('search_no_result', { term: 'mynewpsp', place: 'catalogue' });
  });

  it('sends nothing for personal data', () => {
    reportSearch('me@example.com', 0, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).not.toHaveBeenCalled();
  });

  it('does nothing when the counter is not loaded', () => {
    vi.stubGlobal('window', {});

    expect(() => {
      reportSearch('paystack', 1, 'window');
      vi.advanceTimersByTime(SEARCH_PAUSE_MS);
    }).not.toThrow();
  });
});

describe('classifyLink', () => {
  it('keeps only the host of a link that leaves the site', () => {
    expect(classifyLink('https://paystack.com/pricing?x=1', ORIGIN)).toEqual({ name: 'outbound_click', data: { host: 'paystack.com' } });
  });

  it('recognises an open data download', () => {
    expect(classifyLink('/data/providers.json', ORIGIN)).toEqual({ name: 'download', data: { file: 'providers.json' } });
    expect(classifyLink('/data/coverage.csv', ORIGIN)).toEqual({ name: 'download', data: { file: 'coverage.csv' } });
  });

  it('ignores internal pages, anchors and other schemes', () => {
    expect(classifyLink('/en/providers', ORIGIN)).toBeNull();
    expect(classifyLink('#top', ORIGIN)).toBeNull();
    expect(classifyLink('mailto:a@b.co', ORIGIN)).toBeNull();
  });
});

describe('reportCatalogueChange', () => {
  it('counts a newly chosen family, order and country, not a removal', () => {
    reportCatalogueChange(QUERY, { ...QUERY, family: 'wallet', sort: 'countries' }, 4);
    reportCatalogueChange({ ...QUERY, family: 'wallet' }, QUERY, 9);

    expect(track).toHaveBeenCalledWith('filter', { kind: 'family', value: 'wallet' });
    expect(track).toHaveBeenCalledWith('filter', { kind: 'sort', value: 'countries' });
    expect(track).toHaveBeenCalledTimes(2);
  });

  it('counts each country and method added to the wishes', () => {
    reportCatalogueChange(QUERY, { ...QUERY, wishes: [{ country: 'SN', method: { kind: 'mobile_money', brand: 'wave' } }] }, 3);

    expect(track).toHaveBeenCalledWith('filter', { kind: 'country', value: 'SN' });
    expect(track).toHaveBeenCalledWith('filter', { kind: 'method', value: 'wave' });
  });
});

describe('keepPageview', () => {
  it('counts the first view of a page and drops the query-only changes after it', async () => {
    const { keepPageview } = await import('../src/lib/analytics-pageviews');

    expect(keepPageview('event', { url: '/en/providers/' })).toEqual({ url: '/en/providers/' });
    expect(keepPageview('event', { url: '/en/providers/?family=wallet' })).toBe(false);
    expect(keepPageview('event', { url: '/en/providers/?family=wallet&q=wa' })).toBe(false);
  });

  it('never lets a typed query travel in the address, on a pageview or an event', async () => {
    const { keepPageview } = await import('../src/lib/analytics-pageviews');

    const event = keepPageview('event', { name: 'search', url: '/en/providers/?q=me%40example.com&family=wallet' });

    expect(event).toEqual({ name: 'search', url: '/en/providers/?family=wallet' });
  });
});
