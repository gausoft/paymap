import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import { dataset, messages, paths, provider } from './fixtures/build';
import { FEE, SOURCE } from './fixtures/records';

const sourced = (overrides: Record<string, unknown>): Record<string, unknown> =>
  provider({ sources: { evidence: SOURCE }, ...overrides });

function issuesFor(overrides: Record<string, unknown>): ReturnType<typeof checkDataset> {
  return checkDataset(dataset(sourced(overrides)));
}

describe('provider references', () => {
  it('passes a fully resolved fee', () => {
    expect(issuesFor({ fees: [FEE] })).toEqual([]);
  });

  it('flags an unknown parent and a provider that is its own parent', () => {
    expect(messages(issuesFor({ parent: { value: 'big-pay', source: 'evidence' } }))).toContain(
      'Unknown parent provider "big-pay"',
    );
    expect(paths(issuesFor({ parent: { value: 'acme-pay', source: 'evidence' } }))).toContain('parent.value');
  });

  it('flags an unknown headquarters country', () => {
    const issues = issuesFor({ headquarters: { value: 'SN', source: 'evidence' } });

    expect(paths(issues)).toContain('headquarters.value');
  });

  it('flags an unknown brand and an unknown currency in coverage', () => {
    const coverage = [
      { country: 'TG', methods: [{ kind: 'mobile_money', brand: 'nope' }], currencies: ['ZZZ'], source: 'evidence' },
    ];
    const issues = issuesFor({ coverage });

    expect(paths(issues)).toEqual(expect.arrayContaining(['coverage.0.methods.0.brand', 'coverage.0.currencies.0']));
  });

});

describe('claim references', () => {
  it('flags an unknown regulator in an absence record', () => {
    const issues = issuesFor({ not_found_in: [{ regulator: 'cbn', checked_at: '2026-10-20', source: 'evidence' }] });

    expect(paths(issues)).toContain('not_found_in.0.regulator');
  });

  it('flags an unknown incident country', () => {
    const incidents = [{ date: '2026-07-14', type: 'outage', countries: ['SN'], summary: 'Outage', source: 'evidence' }];

    expect(paths(issuesFor({ incidents }))).toContain('incidents.0.countries.0');
  });

  it('flags unknown fee country, brand and currencies', () => {
    const fee = {
      ...FEE,
      country: 'SN',
      method: { kind: 'mobile_money', brand: 'nope' },
      cap: { amount: 10, currency: 'ZZZ' },
      band: { from: { amount: 0, currency: 'YYY' } },
    };
    const issues = issuesFor({ fees: [fee] });

    expect(paths(issues)).toEqual(
      expect.arrayContaining(['fees.0.country', 'fees.0.method.brand', 'fees.0.cap.currency', 'fees.0.band.from.currency']),
    );
  });

  it('flags unknown country and currencies in payment limits', () => {
    const value = [{ country: 'SN', minimum: { amount: 1, currency: 'ZZZ' }, maximum: { amount: 9, currency: 'ZZZ' } }];
    const issues = issuesFor({ operations: { transaction_limits: { value, source: 'evidence' } } });

    expect(paths(issues)).toEqual(
      expect.arrayContaining([
        'operations.transaction_limits.value.0.country',
        'operations.transaction_limits.value.0.minimum.currency',
        'operations.transaction_limits.value.0.maximum.currency',
      ]),
    );
  });

  it('flags an unknown licence country and regulator', () => {
    const licences = [{ country: 'SN', regulator: 'cbn', type: 'bank', holder: 'Acme', source: 'evidence' }];

    expect(paths(issuesFor({ licences }))).toEqual(expect.arrayContaining(['licences.0.country', 'licences.0.regulator']));
  });

  it('flags a slug that does not match the file name', () => {
    expect(paths(checkDataset(dataset(provider({ slug: 'other-pay' }))))).toContain('slug');
  });
});
