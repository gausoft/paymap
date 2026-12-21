import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { checkFeeCoverage, UNNAMED_BY_SOURCES } from '../src/lib/check-fee-coverage';
import { reporter } from '../src/lib/check-reference-data';
import type { Issue } from '../src/lib/dataset-types';
import { loadDataset } from '../src/lib/load-dataset';
import { providerSchema } from '../src/schema/provider';
import { paths, provider } from './fixtures/build';
import { FEE, SOURCE } from './fixtures/records';

const CARD_ONLY = [{ country: 'TG', collection: true, methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' }];
const NAMED = [{ ...CARD_ONLY[0], methods: [{ kind: 'mobile_money', brand: 'mtn-momo' }] }];

function issuesOf(overrides: Record<string, unknown>, unnamed?: ReadonlySet<string>): Issue[] {
  const issues: Issue[] = [];
  const record = providerSchema.parse(provider({ status: 'verified', verified_at: '2026-10-20', sources: { evidence: SOURCE }, ...overrides }));

  checkFeeCoverage(record, reporter(issues, 'acme'), unnamed);

  return issues;
}

describe('checkFeeCoverage', () => {
  it('reports once a mobile money price in a country whose coverage names no operator', () => {
    expect(paths(issuesOf({ coverage: CARD_ONLY, fees: [FEE, FEE] }))).toEqual(['fees.0.method.kind']);
  });

  it('accepts a priced method the coverage names, and fees that are not collections', () => {
    expect(issuesOf({ coverage: NAMED, fees: [FEE] })).toEqual([]);
    expect(issuesOf({ coverage: CARD_ONLY, fees: [{ ...FEE, direction: 'withdrawal' }] })).toEqual([]);
  });

  it('accepts a method listed as unnamed by the sources', () => {
    expect(issuesOf({ coverage: CARD_ONLY, fees: [FEE] }, new Set(['acme-pay TG mobile_money']))).toEqual([]);
  });

  it('keeps no exception the published sheets no longer need', () => {
    const { dataset } = loadDataset(fileURLToPath(new URL('..', import.meta.url)));
    const issues: Issue[] = [];

    for (const { file, provider: record } of dataset.providers) checkFeeCoverage(record, reporter(issues, file), new Set());

    expect(issues).toHaveLength(UNNAMED_BY_SOURCES.size);
  });
});
