import { describe, expect, it } from 'vitest';

import { expandFees } from '../src/lib/expand-fees';
import type { Issue } from '../src/lib/dataset-types';

const CARD = { kind: 'card' };
const WAVE = { kind: 'wallet', brand: 'wave' };

function expand(fees: unknown): { fees: unknown; issues: Issue[] } {
  const issues: Issue[] = [];
  const sheet: Record<string, unknown> = { fees };

  expandFees({ root: '', issues }, 'data/providers/acme-pay', sheet);

  return { fees: sheet['fees'], issues };
}

describe('fee rules', () => {
  it('leaves a row with one country and one method as it is', () => {
    const row = { country: 'CI', method: CARD, direction: 'collection', percent: 2 };

    expect(expand([row]).fees).toEqual([row]);
  });

  it('spells out every combination of the countries and methods of a rule, countries first', () => {
    const { fees, issues } = expand([{ countries: ['CI', 'SN'], methods: [CARD, WAVE], direction: 'collection', percent: 2 }]);

    expect(issues).toEqual([]);
    expect(fees).toEqual([
      { country: 'CI', method: CARD, direction: 'collection', percent: 2 },
      { country: 'CI', method: WAVE, direction: 'collection', percent: 2 },
      { country: 'SN', method: CARD, direction: 'collection', percent: 2 },
      { country: 'SN', method: WAVE, direction: 'collection', percent: 2 },
    ]);
  });

  it('accepts a list of countries with a single method', () => {
    expect(expand([{ countries: ['CI', 'SN'], method: CARD, percent: 1 }]).fees).toEqual([
      { country: 'CI', method: CARD, percent: 1 },
      { country: 'SN', method: CARD, percent: 1 },
    ]);
  });

  it('reports a rule that holds both a country and a list of countries', () => {
    const { issues } = expand([{ country: 'CI', countries: ['SN'], method: CARD }]);

    expect(issues).toEqual([{ file: 'data/providers/acme-pay', path: 'fees.0', message: 'A rule holds "country" or "countries", not both' }]);
  });

  it('reports an empty list', () => {
    const { issues } = expand([{ countries: [], method: CARD }]);

    expect(issues).toEqual([{ file: 'data/providers/acme-pay', path: 'fees.0.countries', message: 'Must be a non-empty list' }]);
  });
});
