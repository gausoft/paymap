import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import type { Dataset } from '../src/lib/dataset-types';
import { dataset, provider } from './fixtures/build';
import { REGISTER } from './fixtures/records';

function issuesWith(change: (data: Dataset) => void): Array<{ file: string; path: string; message: string }> {
  const data = dataset(provider(), [structuredClone(REGISTER)]);

  change(data);

  return checkDataset(data);
}

describe('reference data', () => {
  it('passes the fixture as is', () => {
    expect(issuesWith(() => undefined)).toEqual([]);
  });

  it.each([
    ['country code', (data: Dataset) => data.countries.push({ ...data.countries[0]! })],
    ['currency code', (data: Dataset) => data.currencies.push({ ...data.currencies[0]! })],
    ['brand id', (data: Dataset) => data.brands.push({ ...data.brands[0]! })],
    ['regulator id', (data: Dataset) => data.regulators.push({ ...data.regulators[0]! })],
  ])('reports a duplicate %s', (label, change) => {
    const issues = issuesWith(change);

    expect(issues.map((issue) => issue.message)).toContainEqual(expect.stringContaining(`Duplicate ${label}`));
  });

  it('flags an unknown country in a brand or a regulator', () => {
    const issues = issuesWith((data) => {
      data.brands[0]!.countries.push('SN');
      data.regulators[0]!.countries.push('NG');
    });

    expect(issues).toEqual(
      expect.arrayContaining([
        { file: 'data/reference/brands.json', path: '0.countries.1', message: 'Unknown country "SN"' },
        { file: 'data/reference/regulators.json', path: '0.countries.1', message: 'Unknown country "NG"' },
      ]),
    );
  });

  it('flags a country whose currency is unknown', () => {
    const issues = issuesWith((data) => {
      data.countries[0]!.currency = 'ZZZ';
    });

    expect(issues).toContainEqual({ file: 'data/reference/countries.json', path: '0.currency', message: 'Unknown currency "ZZZ"' });
  });
});

describe('register files', () => {
  it('flags an unknown regulator', () => {
    const issues = issuesWith((data) => {
      data.registers[0]!.register.regulator = 'cbn';
    });

    expect(issues).toContainEqual({ file: REGISTER.file, path: 'regulator', message: 'Unknown regulator "cbn"' });
  });

  it('flags an unknown entry country', () => {
    const issues = issuesWith((data) => {
      data.registers[0]!.register.entries[0]!.country = 'SN';
    });

    expect(issues).toContainEqual({ file: REGISTER.file, path: 'entries.0.country', message: 'Unknown country "SN"' });
  });
});
