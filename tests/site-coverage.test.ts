import { describe, expect, it } from 'vitest';

import { currencyName } from '../src/i18n/currency-names';
import { coverageView } from '../src/lib/site-coverage';
import { providerSchema } from '../src/schema/provider';
import type { Provider } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const OWN = { kind: 'mobile_money', brand: 'own-pay' } as const;
const NOTE = 'The payout docs list no country.';

const OWN_PAY: Provider = providerSchema.parse(
  provider({
    slug: 'own-pay',
    name: 'Own Pay',
    sources: { terms: SOURCE, docs: SOURCE },
    coverage: [
      { country: 'SN', collection: true, methods: [OWN], currencies: ['XOF'], source: 'terms' },
      { country: 'CI', collection: true, methods: [OWN], currencies: ['XOF'], source: 'terms' },
      { country: 'SN', payout: true, methods: [OWN], currencies: ['XOF'], note: NOTE, source: 'docs' },
      { country: 'CI', payout: true, methods: [OWN], currencies: ['XOF'], note: NOTE, source: 'docs' },
    ],
    capabilities: [{ kind: 'payout_reversal', within_days: 3, source: 'docs' }],
  }),
);

describe('coverageView', () => {
  it('merges the entries of a country into one row, in data order', () => {
    const view = coverageView(OWN_PAY);

    expect(view.rows.map((row) => [row.country, row.collection, row.payout])).toEqual([
      ['SN', true, true],
      ['CI', true, true],
    ]);
  });

  it('leaves out the provider’s own brand and drops the methods column when nothing else is left', () => {
    const view = coverageView(OWN_PAY);

    expect(view.rows.every((row) => row.methods.length === 0)).toBe(true);
    expect(view.showMethods).toBe(false);
  });

  it('writes a shared currency and a shared note once', () => {
    const view = coverageView(OWN_PAY);

    expect(view.singleCurrency).toBe('XOF');
    expect(view.notes).toEqual([NOTE]);
  });

  it('keeps other brands, a sourced no, an unknown answer and several currencies', () => {
    const mixed = providerSchema.parse(
      provider({
        slug: 'mixed-pay',
        name: 'Mixed Pay',
        sources: { evidence: SOURCE },
        coverage: [
          { country: 'GH', collection: true, payout: false, methods: [{ kind: 'card', brand: 'visa' }, { kind: 'mobile_money', brand: 'mtn-momo' }], currencies: ['GHS'], source: 'evidence' },
          { country: 'NG', collection: true, methods: [{ kind: 'card', brand: 'visa' }], currencies: ['NGN', 'USD'], source: 'evidence' },
        ],
      }),
    );
    const view = coverageView(mixed);

    expect(view.rows.map((row) => row.payout)).toEqual([false, undefined]);
    expect(view.rows[0]?.methods).toHaveLength(2);
    expect(view.showMethods).toBe(true);
    expect(view.singleCurrency).toBeNull();
    expect(view.notes).toEqual([]);
  });
});

describe('coverageView answers', () => {
  it('lets a sourced yes win over a sourced no, and drops only methods of the provider’s own brand', () => {
    const record = providerSchema.parse(
      provider({
        slug: 'own-pay',
        name: 'Own Pay',
        sources: { evidence: SOURCE },
        coverage: [
          { country: 'SN', payout: false, methods: [OWN, { kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' },
          { country: 'SN', payout: true, methods: [OWN], currencies: ['XOF'], source: 'evidence' },
        ],
      }),
    );
    const [row] = coverageView(record).rows;

    expect(row?.payout).toBe(true);
    expect(row?.methods).toEqual([{ kind: 'card', brand: 'visa' }]);
  });
});

describe('currencyName', () => {
  it('names the currency in the page language', () => {
    expect(currencyName('fr', 'XOF')).toBe('franc CFA (BCEAO)');
    expect(currencyName('en', 'XOF')).toBe('West African CFA Franc');
  });
});
