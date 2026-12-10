import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { priceTable } from '../src/lib/price-table';
import { collectionOnly, coverageView } from '../src/lib/site-coverage';
import { operationsFacts } from '../src/lib/site-facts';
import { settlementFacts } from '../src/lib/site-settlements';
import { loadSite, dataRoot } from '../src/lib/site-data';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const WAVE = { kind: 'wallet', brand: 'wave' } as const;
const CARD = { kind: 'card' } as const;
const FIXED = { amount: 100, currency: 'XOF' } as const;
const fee = (plan: string, percent: number, extra: object = {}) => ({ country: 'CI', method: WAVE, direction: 'collection', percent, fixed: FIXED, plan, plan_is_processor: true, source: 'pricing', ...extra });

function record(fees: object[]) {
  return providerSchema.parse(
    provider({
      sources: { pricing: SOURCE },
      coverage: [{ country: 'CI', collection: true, methods: [WAVE, { kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'pricing' }],
      fees,
    }),
  );
}

const { lookups } = loadSite(dataRoot());
const strings = providerStrings('fr');

describe('priceTable', () => {
  it('shows the range of a method across providers, and says when a card has no price', () => {
    const table = priceTable(record([fee('Alpha', 4.5, { approximate: true }), fee('Beta', 6), fee('Alpha', 5, { country: 'SN', method: CARD })]), lookups, strings);

    expect(table?.fixed).toBe('100 XOF');
    expect(table?.rows[0]?.cells).toEqual([{ state: 'priced', rate: '≈ 4,5–6 %' }, { state: 'unstated' }]);
    expect(table?.rows[0]?.processors.map((processor) => processor.name)).toEqual(['Alpha', 'Beta']);
  });

  it('keeps the detailed cards as soon as a rate needs more than a cell', () => {
    expect(priceTable(record([fee('Alpha', 4.5, { vat_included: true }), fee('Beta', 6)]), lookups, strings)).toBeNull();
    expect(priceTable(record([fee('Alpha', 4.5), fee('Alpha', 6, { method: CARD })]), lookups, strings)).toBeNull();
    expect(priceTable(record([fee('Alpha', 4.5), fee('Beta', 6, { fixed: undefined })]), lookups, strings)).toBeNull();
    expect(priceTable(record([fee('Alpha', 4.5), fee('Beta', 2, { direction: 'payout' })]), lookups, strings)).toBeNull();
    expect(priceTable(record([fee('Starter', 4.5, { plan_is_processor: undefined }), fee('Pro', 3, { plan_is_processor: undefined })]), lookups, strings)).toBeNull();
  });

  it('does not lend a shared note to a fee without one', () => {
    expect(priceTable(record([fee('Alpha', 4.5, { note: 'Total.' }), fee('Beta', 6)]), lookups, strings)?.note).toBe('');
  });
});

describe('merchant view of a sheet', () => {
  it('keeps the instant pill for delays without condition', () => {
    const settlement = { destination: 'any', min: 0, max: 0, unit: 'minutes', source: 'pricing' };
    const pills = settlementFacts(providerSchema.parse(provider({ sources: { pricing: SOURCE }, settlements: [settlement, { ...settlement, conditional: true }] })), strings).map((fact) => fact.pill);

    expect(pills).toEqual(['fast', 'plain']);
  });

  it('lists countries simply only when nothing is said about sending', () => {
    expect(collectionOnly(coverageView(record([])))).toBe(true);
  });

  it('says where the money lands only when a source does', () => {
    expect(operationsFacts(record([]), strings).some((fact) => fact.id === 'balance')).toBe(false);

    const held = providerSchema.parse(provider({ sources: { pricing: SOURCE }, operations: { merchant_balance: { value: true, source: 'pricing' } } }));

    expect(operationsFacts(held, strings)[0]?.value).toBe(`Sur un solde ${held.name}`);
  });

  it('says a note found on several countries once, and keeps the other notes on their country', () => {
    const table = priceTable(
      record([
        fee('Alpha', 4.5, { note: 'Gateway rate plus 1%.' }),
        fee('Beta', 6, { note: 'Own note.' }),
        fee('Alpha', 4.5, { country: 'SN', note: 'Gateway rate plus 1%.' }),
        fee('Alpha', 4.5, { country: 'TG', note: 'Gateway rate plus 1%.' }),
        fee('Beta', 6, { country: 'TG', note: 'Gateway rate plus 1%.' }),
        fee('Alpha', 4.5, { country: 'KE' }),
      ]),
      lookups,
      strings,
    );

    expect(table?.repeated).toEqual([{ note: 'Gateway rate plus 1%.', countries: ['CI', 'SN', 'TG'], everywhere: false }]);
    expect(table?.rows.map((row) => row.notes)).toEqual([['Own note.'], [], [], []]);
  });
});
