import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { regulatorName } from '../src/i18n/regulator-names';

const REGULATORS: { name: string }[] = JSON.parse(readFileSync('data/reference/regulators.json', 'utf8'));

describe('regulator names', () => {
  it('has a French name for every regulator', () => {
    const missing = REGULATORS.filter(({ name }) => name !== 'Bank Al-Maghrib' && regulatorName('fr', name) === name);

    expect(missing).toEqual([]);
  });

  it('keeps the English name on English pages', () => {
    expect(regulatorName('en', 'Bank of Ghana')).toBe('Bank of Ghana');
  });
});
