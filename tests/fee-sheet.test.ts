import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { feeSections } from '../src/lib/fee-sheet';
import type { FeeSection } from '../src/lib/fee-sheet-types';
import type { Lookups } from '../src/lib/site-types';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const LOOKUPS: Lookups = {
  currencies: new Map(),
  brands: new Map([['mtn-momo', 'MTN MoMo']]),
  regulators: new Map(),
  regulatorCountries: new Map(),
  registers: new Map(),
  unions: new Map([
    ['TG', 'uemoa'],
    ['BJ', 'uemoa'],
    ['SN', 'uemoa'],
  ]),
  marks: new Map(),
  roundMarks: new Set(),
  brandBadges: new Map(),
  methodBadges: new Map(),
};

const MOMO = { kind: 'mobile_money', brand: 'mtn-momo' };
const CARD = { kind: 'card' };
const VISA = { kind: 'card', brand: 'visa' };
const MASTERCARD = { kind: 'card', brand: 'mastercard' };

function fee(country: string, method: object, percent: number, extra: object = {}): object {
  return { country, method, direction: 'collection', percent, payer: 'merchant', source: 'evidence', ...extra };
}

function sections(fees: object[], coverage: object[] = []): FeeSection[] {
  const record = providerSchema.parse(provider({ slug: 'two-pay', sources: { evidence: SOURCE }, fees, coverage }));

  return feeSections(record, LOOKUPS, PROVIDER_EN);
}

describe('feeSections', () => {
  it('gives each method its own line at a shared rate and keeps the limits apart from the rate', () => {
    const [section] = sections([fee('TG', MOMO, 2, { cap: { amount: 5000, currency: 'XOF' } }), fee('TG', CARD, 2, { cap: { amount: 5000, currency: 'XOF' }, card_origin: 'local' }), fee('TG', CARD, 3, { card_origin: 'international' })]);
    const lines = section?.cards[0]?.blocks[0]?.lines ?? [];

    expect(lines.map((line) => line.chips.map((chip) => (chip.kind === 'card' ? chip.label : chip.method.brand)))).toEqual([['mtn-momo'], ['Local card'], ['Card from outside UEMOA']]);
    expect(lines.map((line) => line.rate)).toEqual(['2 %', '2 %', '3 %']);
    expect(lines.slice(0, 2).every((line) => /^max /.test(line.limits))).toBe(true);
  });

  it('says once under the direction what every fee shares, and nothing again on the lines', () => {
    const [section] = sections([fee('TG', MOMO, 1, { vat_included: false, note: 'Same everywhere.' }), fee('BJ', MOMO, 2, { vat_included: false, note: 'Same everywhere.' })]);

    expect(section?.shared).toBe('Paid by the merchant. VAT excluded. Same everywhere.');
    expect(section?.cards.flatMap((card) => [card.common, ...card.blocks.flatMap((block) => block.lines.map((line) => line.note))])).toEqual(['', '', '', '']);
  });

  it('says at the top of a card what its own fees share, and writes the rest under each line', () => {
    const [section] = sections([fee('TG', MOMO, 1, { note: 'First month free.' }), fee('TG', CARD, 2, { note: 'First month free.', payer: 'customer' }), fee('BJ', MOMO, 1, { note: 'Monthly fee.' })]);
    const togo = section?.cards[0];

    expect(togo?.common).toBe('First month free.');
    expect(togo?.blocks[0]?.lines.map((line) => line.note)).toEqual(['Paid by the merchant.', 'Paid by the customer.']);
    expect(section?.cards[1]?.blocks[0]?.lines[0]?.note).toBe('Paid by the merchant. Monthly fee.');
  });

  it('gives the fees outside any plan first, then one block per plan', () => {
    const [section] = sections([fee('TG', MOMO, 1, { plan: 'Pro' }), fee('TG', MOMO, 2)]);

    expect(section?.cards[0]?.blocks.map((block) => block.plan)).toEqual([null, 'Pro']);
  });

  it('says once under a plan what its fees share, and nothing again on their lines', () => {
    const tiers = [1, 2].map((percent) => fee('TG', MOMO, percent, { plan: 'Pro', payer: 'customer', note: 'Total charge.' }));
    const [section] = sections([fee('TG', MOMO, 3, { plan: 'Lite' }), ...tiers]);
    const [lite, pro] = section?.cards[0]?.blocks ?? [];

    expect(pro?.common).toBe('Paid by the customer. Total charge.');
    expect(pro?.lines.map((line) => line.note)).toEqual(['', '']);
    expect(lite?.common).toBe('');
    expect(lite?.lines[0]?.note).toBe('Paid by the merchant.');
  });

  it('says nothing under a plan that the card already says', () => {
    const tiers = [1, 2].map((percent) => fee('TG', MOMO, percent, { plan: 'Pro', note: 'Total charge.' }));
    const [section] = sections([fee('TG', MOMO, 3, { note: 'Total charge.' }), ...tiers, fee('BJ', MOMO, 4)]);
    const [none, pro] = section?.cards[0]?.blocks ?? [];

    expect(section?.cards[0]?.common).toBe('Total charge.');
    expect(none?.common).toBe('');
    expect(pro?.common).toBe('');
    expect(pro?.lines.map((line) => line.note)).toEqual(['', '']);
  });

  it('keeps a single plan of several fees as one block without a plan note', () => {
    const [section] = sections([fee('TG', MOMO, 1, { plan: 'Pro', payer: 'customer' }), fee('TG', CARD, 2, { plan: 'Pro', payer: 'customer' })]);

    expect(section?.cards[0]?.blocks.map((block) => [block.plan, block.common])).toEqual([[null, '']]);
  });

  it('names a single plan under the direction rather than as a block', () => {
    const [section] = sections([fee('TG', MOMO, 1, { plan: 'Pro' }), fee('BJ', MOMO, 2, { plan: 'Pro' })]);

    expect(section?.shared).toMatch(/^Plan: Pro\./);
    expect(section?.cards[0]?.blocks.map((block) => block.plan)).toEqual([null]);
  });

  it('says where a branded card comes from, unless a plain card of the same line already does', () => {
    const [alone] = sections([fee('TG', VISA, 3, { card_origin: 'international' })]);
    const [paired] = sections([fee('TG', VISA, 3, { card_origin: 'international' }), fee('TG', CARD, 3, { card_origin: 'international' })]);

    expect(alone?.cards[0]?.blocks[0]?.lines[0]?.note).toBe('Cards from outside UEMOA.');
    expect(paired?.cards[0]?.blocks[0]?.lines[0]?.note).toBe('');
  });

  it('puts branded cards of two origins at the same rate on two lines', () => {
    const [section] = sections([fee('TG', VISA, 3, { card_origin: 'international' }), fee('TG', MASTERCARD, 3, { card_origin: 'local' })]);

    expect(section?.cards[0]?.blocks[0]?.lines.map((line) => line.note)).toEqual(['Cards from outside UEMOA.', 'Local cards.']);
  });

  it('lists the lines from the cheapest to the dearest, fixed amounts alone last', () => {
    const [section] = sections([
      fee('TG', CARD, 3.2, { card_origin: 'local' }),
      { country: 'TG', method: { kind: 'bank_transfer' }, direction: 'collection', fixed: { amount: 300, currency: 'XOF' }, payer: 'merchant', source: 'evidence' },
      fee('TG', MOMO, 1.95),
      fee('TG', CARD, 2.9, { card_origin: 'international', fixed: { amount: 100, currency: 'XOF' } }),
    ]);

    expect(section?.cards[0]?.blocks[0]?.lines.map((line) => line.rate)).toEqual(['1.95 %', '2.9 % + 100 XOF', '3.2 %', '300 XOF']);
  });

  it('ranks a zero fee as free and compares fixed amounts only in the same currency', () => {
    const [section] = sections([
      fee('TG', MOMO, 1.5),
      { country: 'TG', method: { kind: 'bank_transfer' }, direction: 'collection', fixed: { amount: 0, currency: 'XOF' }, payer: 'merchant', source: 'evidence' },
      fee('TG', CARD, 2, { card_origin: 'local', fixed: { amount: 100, currency: 'XOF' } }),
      fee('TG', CARD, 2, { card_origin: 'international', fixed: { amount: 1, currency: 'USD' } }),
    ]);

    expect(section?.cards[0]?.blocks[0]?.lines.map((line) => line.rate)).toEqual(['Free', '1.5 %', '2 % + 100 XOF', '2 % + 1 USD']);
  });

  it('leaves the provider own brand without a chip', () => {
    const [section] = sections([fee('TG', { kind: 'wallet', brand: 'two-pay' }, 1)]);

    expect(section?.cards[0]?.blocks[0]?.lines[0]?.chips).toEqual([]);
  });

  it('orders the countries like the coverage table, the others after', () => {
    const covered = (country: string): object => ({ country, collection: true, methods: [MOMO], currencies: ['XOF'], source: 'evidence' });
    const [section] = sections([fee('TG', MOMO, 1), fee('BJ', MOMO, 1), fee('SN', MOMO, 2)], [covered('SN'), covered('BJ')]);

    expect(section?.cards.map((card) => card.country)).toEqual(['SN', 'BJ', 'TG']);
  });
});

describe('rates read from a merchant account', () => {
  const sources = { evidence: SOURCE, account: { ...SOURCE, kind: 'integrator_evidence' } };
  const fees = [
    fee('TG', MOMO, 3, { source: 'account', note: 'Dashboard' }),
    fee('TG', CARD, 5, { note: 'Home page' }),
    fee('BJ', CARD, 5, { note: 'Home page' }),
  ];
  const record = providerSchema.parse(provider({ slug: 'two-pay', sources: { ...sources, evidence: { ...SOURCE, kind: 'official_page' } }, fees, coverage: [] }));
  const [collection] = feeSections(record, LOOKUPS, PROVIDER_EN);

  it('says the published note once, above the countries', () => {
    expect(collection?.shared).toBe('Paid by the merchant. Home page.');
  });

  it('says where the private rates come from at the top of their card, and nowhere else', () => {
    const togo = collection?.cards.find((card) => card.country === 'TG');

    expect(togo?.unpublished).toBe('Dashboard.');
    expect(togo?.blocks.flatMap((block) => block.lines.map((line) => line.note))).toEqual(['', '']);
    expect(collection?.cards.find((card) => card.country === 'BJ')?.unpublished).toBe('');
  });

  const read = (list: object[]) =>
    feeSections(providerSchema.parse(provider({ slug: 'two-pay', sources: { ...sources, evidence: { ...SOURCE, kind: 'official_page' } }, fees: list, coverage: [] })), LOOKUPS, PROVIDER_EN)[0];

  it('heads a card holding only private rates with their note', () => {
    const section = read([fee('SN', MOMO, 3, { source: 'account', note: 'Dashboard' }), fee('SN', CARD, 4, { source: 'account', note: 'Dashboard' }), fee('BJ', CARD, 5, { note: 'Home page' })]);

    expect(section?.cards.find((card) => card.country === 'SN')?.unpublished).toBe('Dashboard.');
  });

  it('never lets the published note cover a private rate that has none', () => {
    const section = read([fee('TG', MOMO, 3, { source: 'account' }), fee('BJ', CARD, 5, { note: 'Home page' })]);

    expect(section?.shared).toBe('Paid by the merchant.');
  });
});

describe('methods sharing a rate', () => {
  it('says each origin on every line and the rest once, under the last of its group', () => {
    const extra = { note: 'Tiered.' };
    const [section] = sections([
      fee('TG', VISA, 3, { ...extra, card_origin: 'local' }), fee('TG', MASTERCARD, 3, { ...extra, card_origin: 'local' }),
      fee('TG', VISA, 4, { ...extra, card_origin: 'international' }), fee('TG', MASTERCARD, 4, { ...extra, card_origin: 'international' }),
    ]);
    const lines = section?.cards[0]?.blocks[0]?.lines ?? [];

    expect(lines.map((line) => line.joined)).toEqual([true, false, true, false]);
    expect(lines.every((line) => line.note !== '')).toBe(true);
    expect(lines[0]?.note).not.toBe(lines[2]?.note);
  });
});
