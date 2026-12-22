import { describe, expect, it } from 'vitest';

import { DAY_MS, KEPT_DAYS, MAX_SEARCHES } from '../src/memory/memory-constants';
import { EMPTY_MEMORY, parseMemory, withoutExpired, withoutSearch, withSearch } from '../src/memory/search-history';

const NOW = 1_800_000_000_000;

describe('withSearch', () => {
  it('puts the newest query first and replaces an earlier run of it', () => {
    const first = withSearch(EMPTY_MEMORY, 'Wave', NOW);
    const second = withSearch(first, 'orange money', NOW + 1);
    const again = withSearch(second, '  WAVE ', NOW + 2);

    expect(again.searches.map((trace) => trace.term)).toEqual(['wave', 'orange money']);
  });

  it('never keeps a query that looks personal', () => {
    expect(withSearch(EMPTY_MEMORY, 'jane@example.com', NOW)).toBe(EMPTY_MEMORY);
    expect(withSearch(EMPTY_MEMORY, '+228 90 12 34 56', NOW)).toBe(EMPTY_MEMORY);
    expect(withSearch(EMPTY_MEMORY, 'sk_live_a1b2c3d4e5', NOW)).toBe(EMPTY_MEMORY);
  });

  it('keeps no more than the limit, dropping the oldest', () => {
    const full = Array.from({ length: MAX_SEARCHES + 5 }, (_, index) => `term ${String.fromCharCode(97 + (index % 26))}${index}`).reduce(
      (memory, query, index) => withSearch(memory, query, NOW + index),
      EMPTY_MEMORY,
    );

    expect(full.searches).toHaveLength(MAX_SEARCHES);
    expect(full.searches[0]?.term).toBe('term y24');
  });
});

describe('withoutSearch', () => {
  it('forgets one term only', () => {
    const memory = withSearch(withSearch(EMPTY_MEMORY, 'wave', NOW), 'paystack', NOW + 1);

    expect(withoutSearch(memory, 'wave').searches.map((trace) => trace.term)).toEqual(['paystack']);
  });
});

describe('withoutExpired', () => {
  it('forgets what is older than the kept time', () => {
    const old = withSearch(EMPTY_MEMORY, 'wave', NOW - (KEPT_DAYS + 1) * DAY_MS);
    const recent = withSearch(old, 'paystack', NOW - DAY_MS);

    expect(withoutExpired(recent, NOW).searches.map((trace) => trace.term)).toEqual(['paystack']);
  });
});

describe('parseMemory', () => {
  it('starts empty when nothing is stored or the value is damaged', () => {
    expect(parseMemory(null)).toBe(EMPTY_MEMORY);
    expect(parseMemory('{not json')).toBe(EMPTY_MEMORY);
    expect(parseMemory('42')).toEqual(EMPTY_MEMORY);
  });

  it('keeps well-formed traces and leaves out the rest', () => {
    const raw = JSON.stringify({ searches: [{ term: 'wave', at: NOW }, { term: 'a@b.co', at: NOW }, { term: 'x' }, 'wave'] });

    expect(parseMemory(raw).searches).toEqual([{ term: 'wave', at: NOW }]);
  });
});
