import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import { providerSchema } from '../src/schema/provider';
import { dataset, messages, paths, provider, withoutSources } from './fixtures/build';
import { CLAIMS, SOURCE } from './fixtures/records';

describe.each(CLAIMS)('$name claim', ({ overrides }) => {
  it('is rejected without a source', () => {
    const record = provider({ sources: { evidence: SOURCE }, ...(withoutSources(overrides) as object) });

    expect(providerSchema.safeParse(record).success).toBe(false);
  });

  it('is flagged when its source is not declared', () => {
    const issues = checkDataset(dataset(provider(overrides)));

    expect(messages(issues)).toContain('Unknown source "evidence"');
  });

  it('counts as a use of its source, however nested', () => {
    const issues = checkDataset(dataset(provider({ sources: { evidence: SOURCE }, ...overrides })));

    expect(paths(issues)).not.toContain('sources.evidence');
    expect(messages(issues)).not.toContain('Unknown source "evidence"');
  });
});

describe('sources map', () => {
  it('flags a declared source nobody uses', () => {
    const issues = checkDataset(dataset(provider({ sources: { evidence: SOURCE } })));

    expect(paths(issues)).toContain('sources.evidence');
  });

  it('rejects a source without an observation date', () => {
    const { observed_at: _date, ...undated } = SOURCE;

    expect(providerSchema.safeParse(provider({ sources: { evidence: undated } })).success).toBe(false);
  });

  it('accepts an identity-only draft, lifecycle omitted meaning active', () => {
    expect(providerSchema.safeParse(provider()).success).toBe(true);
  });

  it('rejects "active" as an explicit lifecycle and a bare lifecycle string', () => {
    const explicit = provider({ sources: { evidence: SOURCE }, lifecycle: { value: 'active', source: 'evidence' } });

    expect(providerSchema.safeParse(explicit).success).toBe(false);
    expect(providerSchema.safeParse(provider({ lifecycle: 'acquired' })).success).toBe(false);
  });

  it('rejects a bare headquarters or parent string', () => {
    expect(providerSchema.safeParse(provider({ headquarters: 'TG' })).success).toBe(false);
    expect(providerSchema.safeParse(provider({ parent: 'big-pay' })).success).toBe(false);
  });
});
