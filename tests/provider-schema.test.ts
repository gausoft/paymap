import { describe, expect, it } from 'vitest';

import { providerSchema } from '../src/schema/provider';
import { registerSchema } from '../src/schema/register';
import { provider } from './fixtures/build';
import { FEE, REGISTER, SOURCE } from './fixtures/records';

const XOF = (amount: number): { amount: number; currency: string } => ({ amount, currency: 'XOF' });

function acceptsFee(fee: Record<string, unknown>): boolean {
  return providerSchema.safeParse(provider({ sources: { evidence: SOURCE }, fees: [{ ...FEE, ...fee }] })).success;
}

describe('provider schema', () => {
  it('rejects a verified record without verified_at', () => {
    expect(providerSchema.safeParse(provider({ status: 'verified' })).success).toBe(false);
  });

  it('rejects unknown fields', () => {
    expect(providerSchema.safeParse(provider({ rating: 5 })).success).toBe(false);
  });
});

describe('capabilities', () => {
  function acceptsCapability(capability: Record<string, unknown>): boolean {
    return providerSchema.safeParse(provider({ sources: { evidence: SOURCE }, capabilities: [{ source: 'evidence', ...capability }] })).success;
  }

  it('accepts a known kind, with or without a time limit', () => {
    expect(acceptsCapability({ kind: 'refund' })).toBe(true);
    expect(acceptsCapability({ kind: 'payout_reversal', within_days: 3 })).toBe(true);
  });

  it('rejects an unknown kind, a time limit that is not a positive whole number, and no source', () => {
    expect(acceptsCapability({ kind: 'lending' })).toBe(false);
    expect(acceptsCapability({ kind: 'refund', within_days: 0 })).toBe(false);
    expect(acceptsCapability({ kind: 'refund', within_days: 1.5 })).toBe(false);
    expect(providerSchema.safeParse(provider({ capabilities: [{ kind: 'refund' }] })).success).toBe(false);
  });
});

describe('fee amounts', () => {
  it('accepts a percent fee with a consistent cap and minimum', () => {
    expect(acceptsFee({ cap: XOF(5000), minimum: XOF(100) })).toBe(true);
  });

  it('rejects a fee with neither percent nor fixed amount', () => {
    expect(acceptsFee({ percent: undefined })).toBe(false);
  });

  it('rejects a cap or a minimum without a percent', () => {
    expect(acceptsFee({ percent: undefined, fixed: XOF(100), cap: XOF(5000) })).toBe(false);
    expect(acceptsFee({ percent: undefined, fixed: XOF(100), minimum: XOF(50) })).toBe(false);
  });

  it('rejects a minimum above the cap in the same currency', () => {
    expect(acceptsFee({ cap: XOF(100), minimum: XOF(500) })).toBe(false);
    expect(acceptsFee({ cap: XOF(100), minimum: { amount: 500, currency: 'XAF' } })).toBe(true);
  });

  it('rejects a cap below the fixed amount in the same currency', () => {
    expect(acceptsFee({ fixed: XOF(500), cap: XOF(100) })).toBe(false);
    expect(acceptsFee({ fixed: XOF(100), cap: XOF(100) })).toBe(true);
  });
});

describe('fee band', () => {
  it('accepts an ordered band in one currency', () => {
    expect(acceptsFee({ band: { from: XOF(0), to: XOF(1000) } })).toBe(true);
    expect(acceptsFee({ band: { from: XOF(1000) } })).toBe(true);
  });

  it('rejects an empty band', () => {
    expect(acceptsFee({ band: {} })).toBe(false);
  });

  it('rejects a band whose from exceeds to', () => {
    expect(acceptsFee({ band: { from: XOF(1000), to: XOF(10) } })).toBe(false);
  });

  it('rejects a band with mixed currencies', () => {
    expect(acceptsFee({ band: { from: XOF(0), to: { amount: 1000, currency: 'XAF' } } })).toBe(false);
  });
});

describe('onboarding days', () => {
  const days = (value: { min: number; max: number }): boolean =>
    providerSchema.safeParse(provider({ sources: { evidence: SOURCE }, onboarding: { days: { value, source: 'evidence' } } }))
      .success;

  it('accepts min <= max and rejects min > max', () => {
    expect(days({ min: 2, max: 2 })).toBe(true);
    expect(days({ min: 5, max: 1 })).toBe(false);
  });
});

describe('dates', () => {
  const withDate = (date: string): Record<string, unknown> => ({
    verified: provider({ status: 'verified', verified_at: date }),
    source: provider({ sources: { evidence: { ...SOURCE, observed_at: date } } }),
    incident: provider({ incidents: [{ date, type: 'outage', countries: ['TG'], summary: 'Outage', source: 'evidence' }] }),
    absence: provider({ not_found_in: [{ regulator: 'bceao', checked_at: date, source: 'evidence' }] }),
  });

  it.each(['2026-02-30', '2026-02-29', '2026-13-01', '2026-04-31'])('rejects %s everywhere', (date) => {
    for (const record of Object.values(withDate(date))) {
      expect(providerSchema.safeParse(record).success).toBe(false);
    }
    expect(registerSchema.safeParse({ ...REGISTER.register, as_of: date }).success).toBe(false);
  });

  it('accepts a leap day', () => {
    for (const record of Object.values(withDate('2024-02-29'))) {
      expect(providerSchema.safeParse(record).success).toBe(true);
    }
    expect(registerSchema.safeParse({ ...REGISTER.register, observed_at: '2024-02-29' }).success).toBe(true);
  });
});

describe('coverage methods', () => {
  function acceptsMethods(methods: Array<Record<string, unknown>>): boolean {
    const row = { country: 'CI', methods, currencies: ['XOF'], source: 'evidence' };

    return providerSchema.safeParse(provider({ sources: { evidence: SOURCE }, coverage: [row] })).success;
  }

  it('refuses a card or a mobile money method without a brand', () => {
    expect(acceptsMethods([{ kind: 'card' }])).toBe(false);
    expect(acceptsMethods([{ kind: 'mobile_money' }])).toBe(false);
  });

  it('accepts a named card network or operator, and kinds that carry no brand', () => {
    expect(acceptsMethods([{ kind: 'card', brand: 'visa' }, { kind: 'mobile_money', brand: 'wave' }])).toBe(true);
    expect(acceptsMethods([{ kind: 'bank_transfer' }])).toBe(true);
  });
});
