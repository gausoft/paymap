import { describe, expect, it } from 'vitest';
import { registerSearches } from '../src/lib/licence-absences';

describe('registerSearches', () => {
  it('reads one register as one statement, whatever the lists and countries', () => {
    const checked = { checked_at: '2026-01-10' };

    expect(
      registerSearches([
        { regulator: 'bceao', country: 'BJ', source: 'list-a', ...checked },
        { regulator: 'bceao', country: 'TG', source: 'list-a', ...checked },
        { regulator: 'bceao', country: 'BJ', source: 'list-b', ...checked },
        { regulator: 'dgtcfm', country: 'CM', source: 'treasury', ...checked },
      ]),
    ).toEqual([
      { regulator: 'bceao', checkedAt: '2026-01-10', countries: ['BJ', 'TG'] },
      { regulator: 'dgtcfm', checkedAt: '2026-01-10', countries: ['CM'] },
    ]);
  });

  it('keeps two dates apart and accepts a register without a country', () => {
    expect(
      registerSearches([
        { regulator: 'bceao', checked_at: '2026-01-10', source: 'list-a' },
        { regulator: 'bceao', checked_at: '2026-02-10', source: 'list-b' },
      ]),
    ).toEqual([
      { regulator: 'bceao', checkedAt: '2026-01-10', countries: [] },
      { regulator: 'bceao', checkedAt: '2026-02-10', countries: [] },
    ]);
  });
});
