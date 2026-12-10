import { describe, expect, it } from 'vitest';
import { registerSearches } from '../src/lib/licence-absences';

describe('registerSearches', () => {
  it('reads one register page as one statement, whatever the countries, and each list apart', () => {
    const checked = { checked_at: '2026-01-10' };

    expect(
      registerSearches([
        { regulator: 'bceao', country: 'BJ', source: 'list-a', ...checked },
        { regulator: 'bceao', country: 'TG', source: 'list-a', ...checked },
        { regulator: 'bceao', country: 'BJ', source: 'list-b', ...checked },
        { regulator: 'dgtcfm', country: 'CM', source: 'treasury', ...checked },
      ]),
    ).toEqual([
      { regulator: 'bceao', checkedAt: '2026-01-10', source: 'list-a', countries: ['BJ', 'TG'] },
      { regulator: 'bceao', checkedAt: '2026-01-10', source: 'list-b', countries: ['BJ'] },
      { regulator: 'dgtcfm', checkedAt: '2026-01-10', source: 'treasury', countries: ['CM'] },
    ]);
  });

  it('keeps two dates apart and accepts a register without a country', () => {
    expect(
      registerSearches([
        { regulator: 'bceao', checked_at: '2026-01-10', source: 'list-a' },
        { regulator: 'bceao', checked_at: '2026-02-10', source: 'list-b' },
      ]),
    ).toEqual([
      { regulator: 'bceao', checkedAt: '2026-01-10', source: 'list-a', countries: [] },
      { regulator: 'bceao', checkedAt: '2026-02-10', source: 'list-b', countries: [] },
    ]);
  });
});
