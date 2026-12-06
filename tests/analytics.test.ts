import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SEARCH_PAUSE_MS } from '../src/lib/analytics-config';
import type { CatalogueQuery } from '../src/lib/catalogue-types';

const ORIGIN = 'https://paymap.africa';
const QUERY: CatalogueQuery = { family: null, text: '', sort: 'name', wishes: [], profile: 'company' };

const track = vi.fn();

/** Fresh copies of the modules, since the counter code keeps state between calls. */
async function load() {
  return {
    ...(await import('../src/lib/analytics')),
    ...(await import('../src/lib/analytics-filters')),
    ...(await import('../src/lib/analytics-links')),
    ...(await import('../src/lib/analytics-pageviews')),
  };
}

beforeEach(() => {
  vi.resetModules();
  vi.useFakeTimers();
  vi.stubGlobal('window', { umami: { track }, location: { origin: ORIGIN } });
});

afterEach(() => {
  track.mockReset();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('cleanTerm', () => {
  it('lowers the case and collapses spaces', async () => {
    const { cleanTerm } = await load();

    expect(cleanTerm('  Wave   Sénégal ')).toBe('wave sénégal');
    expect(cleanTerm('bceao 2026')).toBe('bceao 2026');
  });

  it.each([
    ['an address', 'someone@example.com'],
    ['a phone number', '+228 90 12 34 56'],
    ['a link', 'https://example.com/reset'],
    ['one very long word', 'abcdefghijklmnopqrstuvwxyzabcdefghij'],
    ['a reference mixing letters and digits', 'fr76a1b2c3d4'],
    ['a number split by slashes', '90/12/34/56'],
    ['a number split in short groups', '90 12 34'],
    ['a number hidden after many words', 'a b c d e f g 123456'],
    ['digits of another script', '٠١٢٣٤٥٦٧'],
    ['a single character', 'a'],
  ])('drops %s', async (_label, text) => {
    const { cleanTerm } = await load();

    expect(cleanTerm(text)).toBeNull();
  });

  it('keeps a few words only', async () => {
    const { cleanTerm } = await load();

    expect(cleanTerm('one two three four five six seven eight')).toBe('one two three four five six');
  });
});

describe('reportSearch', () => {
  it('counts a search once the visitor pauses, not on each keystroke', async () => {
    const { reportSearch } = await load();

    reportSearch('wa', 5, 'window');
    reportSearch('wav', 4, 'window');
    reportSearch('wave', 3, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('search', { term: 'wave', results: 3, place: 'window' });
  });

  it('counts the same words once, not again while they stay typed', async () => {
    const { reportSearch } = await load();

    reportSearch('wave', 3, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);
    reportSearch('wave', 3, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledTimes(1);
  });

  it('reports a search without answer as missing from the directory', async () => {
    const { reportSearch } = await load();

    reportSearch('mynewpsp', 0, 'catalogue');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledWith('search_no_result', { term: 'mynewpsp', place: 'catalogue' });
  });

  it('sends nothing for personal data, and the same call with plain words does send', async () => {
    const { reportSearch } = await load();

    reportSearch('me@example.com', 0, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);
    expect(track).not.toHaveBeenCalled();

    reportSearch('me example com', 0, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);
    expect(track).toHaveBeenCalled();
  });

  it('forgets a search the visitor erased before the pause ended', async () => {
    const { reportSearch } = await load();

    reportSearch('john doe', 0, 'window');
    reportSearch('', 0, 'window');
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).not.toHaveBeenCalled();
  });

  it('does nothing when the counter is not loaded', async () => {
    vi.stubGlobal('window', {});
    const { reportSearch } = await load();

    reportSearch('paystack', 1, 'window');

    expect(() => vi.advanceTimersByTime(SEARCH_PAUSE_MS)).not.toThrow();
  });
});

describe('classifyLink', () => {
  it('keeps only the host of a link that leaves the site', async () => {
    const { classifyLink } = await load();

    expect(classifyLink('https://paystack.com/pricing?x=1', ORIGIN)).toEqual({ name: 'outbound_click', data: { host: 'paystack.com' } });
  });

  it('recognises an open data download', async () => {
    const { classifyLink } = await load();

    expect(classifyLink('/data/providers.json', ORIGIN)).toEqual({ name: 'download', data: { file: 'providers.json' } });
    expect(classifyLink('/data/coverage.csv', ORIGIN)).toEqual({ name: 'download', data: { file: 'coverage.csv' } });
  });

  it('ignores internal pages, anchors and other schemes', async () => {
    const { classifyLink } = await load();

    expect(classifyLink('/en/providers', ORIGIN)).toBeNull();
    expect(classifyLink('#top', ORIGIN)).toBeNull();
    expect(classifyLink('mailto:a@b.co', ORIGIN)).toBeNull();
  });
});

describe('listenToLinks', () => {
  class FakeElement {
    constructor(private readonly href: string) {}

    closest(): { getAttribute: () => string } {
      return { getAttribute: () => this.href };
    }
  }

  it('counts a click on an outside link, and not a right click', async () => {
    const handlers: Array<(event: unknown) => void> = [];
    vi.stubGlobal('Element', FakeElement);
    vi.stubGlobal('document', { addEventListener: (_name: string, handler: (event: unknown) => void) => handlers.push(handler) });
    const { listenToLinks } = await load();

    listenToLinks();
    handlers.forEach((handle) => handle({ button: 0, target: new FakeElement('https://paystack.com/pricing') }));
    handlers.forEach((handle) => handle({ button: 2, target: new FakeElement('https://paystack.com/pricing') }));

    expect(track).toHaveBeenCalledTimes(handlers.length);
    expect(track).toHaveBeenCalledWith('outbound_click', { host: 'paystack.com' });
  });
});

describe('reportCatalogueChange', () => {
  it('counts a newly chosen family, order and profile, not a removal', async () => {
    const { reportCatalogueChange } = await load();

    reportCatalogueChange(QUERY, { ...QUERY, family: 'wallet', sort: 'countries', profile: 'individual' }, 4);
    reportCatalogueChange({ ...QUERY, family: 'wallet' }, QUERY, 9);

    expect(track).toHaveBeenCalledWith('filter', { kind: 'family', value: 'wallet' });
    expect(track).toHaveBeenCalledWith('filter', { kind: 'sort', value: 'countries' });
    expect(track).toHaveBeenCalledWith('filter', { kind: 'profile', value: 'individual' });
    expect(track).toHaveBeenCalledTimes(3);
  });

  it('counts each country and method added to the wishes', async () => {
    const { reportCatalogueChange } = await load();

    reportCatalogueChange(QUERY, { ...QUERY, wishes: [{ country: 'SN', method: { kind: 'mobile_money', brand: 'wave' } }] }, 3);

    expect(track).toHaveBeenCalledWith('filter', { kind: 'country', value: 'SN' });
    expect(track).toHaveBeenCalledWith('filter', { kind: 'method', value: 'wave' });
  });

  it('does not count a country again when only its method is added', async () => {
    const { reportCatalogueChange } = await load();
    const first = { ...QUERY, wishes: [{ country: 'SN', method: null }] };
    const second = { ...QUERY, wishes: [{ country: 'SN', method: { kind: 'card' as const } }] };

    reportCatalogueChange(first, second, 3);

    expect(track).toHaveBeenCalledTimes(1);
    expect(track).toHaveBeenCalledWith('filter', { kind: 'method', value: 'card' });
  });

  it('counts a typed search in the catalogue after the pause', async () => {
    const { reportCatalogueChange } = await load();

    reportCatalogueChange(QUERY, { ...QUERY, text: 'wave' }, 2);
    vi.advanceTimersByTime(SEARCH_PAUSE_MS);

    expect(track).toHaveBeenCalledWith('search', { term: 'wave', results: 2, place: 'catalogue' });
  });
});

describe('keepPageview', () => {
  it('counts the first view of a page and drops the query-only changes after it', async () => {
    const { keepPageview } = await load();

    expect(keepPageview('event', { url: '/en/providers/' })).toEqual({ url: '/en/providers/' });
    expect(keepPageview('event', { url: '/en/providers/?family=wallet' })).toBe(false);
    expect(keepPageview('event', { url: '/en/providers/?family=wallet&q=wa' })).toBe(false);
  });

  it('counts a page that differs from the last one', async () => {
    const { keepPageview } = await load();

    keepPageview('event', { url: '/en/providers/' });

    expect(keepPageview('event', { url: '/en/glossary/' })).toEqual({ url: '/en/glossary/' });
  });

  it('never lets a typed query travel in the address, on a pageview or an event', async () => {
    const { keepPageview } = await load();

    const event = keepPageview('event', { name: 'search', url: '/en/providers/?q=me%40example.com&family=wallet' });

    expect(event).toEqual({ name: 'search', url: '/en/providers/?family=wallet' });
  });

  it('cleans the page of the site the visitor came from, and keeps only host and path of any other', async () => {
    const { keepPageview } = await load();

    const own = keepPageview('event', { url: '/en/providers/wave', referrer: 'https://paymap.africa/en/providers/?q=wave&family=wallet' });
    const other = keepPageview('event', { url: '/en/glossary/', referrer: 'https://example.org/post?token=secret&q=x#top' });

    expect(own).toEqual({ url: '/en/providers/wave', referrer: 'https://paymap.africa/en/providers/?family=wallet' });
    expect(other).toEqual({ url: '/en/glossary/', referrer: 'https://example.org/post' });
  });

  it('leaves an empty referrer empty', async () => {
    const { keepPageview } = await load();

    expect(keepPageview('event', { name: 'search', url: '/en/', referrer: '' })).toEqual({ name: 'search', url: '/en/', referrer: '' });
  });

  it('does not take anything but an event for a pageview', async () => {
    const { keepPageview } = await load();

    keepPageview('event', { url: '/en/providers/' });

    expect(keepPageview('identify', { id: 'visitor' })).toEqual({ id: 'visitor' });
    expect(keepPageview('event', { url: '/en/glossary/' })).toEqual({ url: '/en/glossary/' });
  });
});
