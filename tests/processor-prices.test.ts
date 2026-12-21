import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { processorPrices } from '../src/lib/processor-prices';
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

describe('processorPrices', () => {
  it('gives each processor its own price in full, cheapest first, with its methods and countries', () => {
    const prices = processorPrices(record([fee('Beta', 6), fee('Alpha', 4.5, { approximate: true }), fee('Alpha', 4.5, { approximate: true, country: 'SN' }), fee('Alpha', 5, { method: CARD })]), lookups, strings);

    expect(prices?.processors.map(({ name, prices: list }) => [name, list])).toEqual([
      ['Alpha', [{ rate: '≈ 4,5 % + 100 XOF', reach: [{ methods: [WAVE], countries: ['CI', 'SN'] }] }, { rate: '5 % + 100 XOF', reach: [{ methods: [CARD], countries: ['CI'] }] }]],
      ['Beta', [{ rate: '6 % + 100 XOF', reach: [{ methods: [WAVE], countries: ['CI'] }] }]],
    ]);
  });

  it('never pairs a method with a country the source does not give for it', () => {
    const mtn = { kind: 'mobile_money', brand: 'mtn-momo' } as const;
    const prices = processorPrices(record([fee('Alpha', 4.5), fee('Alpha', 4.5, { method: mtn, country: 'GH' }), fee('Beta', 6)]), lookups, strings);

    expect(prices?.processors[0]?.prices[0]?.reach).toEqual([{ methods: [WAVE], countries: ['CI'] }, { methods: [mtn], countries: ['GH'] }]);
  });

  it('keeps the cards by country as soon as a price needs more than one line, or changes with the country', () => {
    expect(processorPrices(record([fee('Alpha', 4.5, { vat_included: true }), fee('Beta', 6)]), lookups, strings)).toBeNull();
    expect(processorPrices(record([fee('Alpha', 4.5), fee('Alpha', 6, { method: CARD })]), lookups, strings)).toBeNull();
    expect(processorPrices(record([fee('Alpha', 4.5), fee('Alpha', 5, { country: 'SN' }), fee('Beta', 6)]), lookups, strings)).toBeNull();
    expect(processorPrices(record([fee('Alpha', 4.5), fee('Beta', 2, { direction: 'payout' })]), lookups, strings)).toBeNull();
    expect(processorPrices(record([fee('Starter', 4.5, { plan_is_processor: undefined }), fee('Pro', 3, { plan_is_processor: undefined })]), lookups, strings)).toBeNull();
  });

  it('says a note once, with the processors and countries that carry it', () => {
    const noted = record([fee('Alpha', 4.5, { note: 'Total.' }), fee('Alpha', 4.5, { country: 'SN', note: 'Total.' }), fee('Beta', 6, { note: 'Total.' }), fee('Gamma', 7)]);

    expect(processorPrices(noted, lookups, strings)?.notes).toEqual([{ text: 'Total.', about: 'Alpha, Beta', countries: ['CI', 'SN'] }]);
  });

  it('keeps in its card a note about one processor alone', () => {
    const prices = processorPrices(record([fee('Alpha', 4.5, { note: 'Own.' }), fee('Beta', 6)]), lookups, strings);

    expect(prices?.notes).toEqual([]);
    expect(prices?.processors.map((processor) => processor.remarks)).toEqual([['Own.'], []]);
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
});
