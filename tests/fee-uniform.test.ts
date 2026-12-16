import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { feeSections } from '../src/lib/fee-sheet';
import type { FeeSection } from '../src/lib/fee-sheet-types';
import type { Lookups } from '../src/lib/site-types';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const LOOKUPS: Lookups = {
  currencies: new Map(),
  brands: new Map(),
  regulators: new Map(),
  regulatorCountries: new Map(),
  registers: new Map(),
  unions: new Map(),
  marks: new Map(),
  roundMarks: new Set(),
  brandBadges: new Map(),
  methodBadges: new Map(),
};

const MOMO = { kind: 'mobile_money', brand: 'mtn-momo' };
const ORANGE = { kind: 'mobile_money', brand: 'orange-money' };
const CARD = { kind: 'card' };

function fee(country: string, method: object, extra: object = {}): object {
  return { country, method, direction: 'collection', percent: 15, payer: 'merchant', source: 'evidence', ...extra };
}

function sections(fees: object[], sources: object = { evidence: SOURCE }): FeeSection[] {
  const record = providerSchema.parse(provider({ slug: 'flat-pay', sources, fees }));

  return feeSections(record, LOOKUPS, PROVIDER_EN);
}

const FLAT = [fee('TG', MOMO), fee('TG', CARD), fee('BJ', MOMO), fee('SN', MOMO), fee('SN', ORANGE)];

describe('a uniform direction', () => {
  it('says the rate once and each method with its countries, the widest first', () => {
    const [section] = sections(FLAT);

    expect(section?.uniform?.rate).toBe('15 %');
    expect(section?.uniform?.methods.map((reach) => [reach.chip?.kind === 'method' ? reach.chip.method.brand : 'card', reach.countries])).toEqual([
      ['mtn-momo', ['TG', 'BJ', 'SN']],
      ['card', ['TG']],
      ['orange-money', ['SN']],
    ]);
  });

  it('names a card without brand by the word the page uses', () => {
    const [section] = sections(FLAT);

    expect(section?.uniform?.methods[1]?.chip).toEqual({ kind: 'card', label: 'Card' });
    expect(feeSections(providerSchema.parse(provider({ slug: 'flat-pay', sources: { evidence: SOURCE }, fees: FLAT })), LOOKUPS, PROVIDER_FR)[0]?.uniform?.methods[1]?.chip).toEqual({ kind: 'card', label: 'Carte' });
  });

  it('keeps the limits with the rate', () => {
    const cap = { amount: 5000, currency: 'XOF' };
    const [section] = sections([fee('TG', MOMO, { cap }), fee('BJ', MOMO, { cap })]);

    expect(section?.uniform?.limits).toBe('max 5,000 XOF');
  });

  it('is decided for each direction on its own', () => {
    const [collect, payout] = sections([...FLAT, fee('TG', MOMO, { direction: 'payout', percent: 1 }), fee('BJ', MOMO, { direction: 'payout', percent: 2 })]);

    expect(collect?.uniform).not.toBeNull();
    expect(payout?.uniform).toBeNull();
  });
});

describe('a direction that stays in cards', () => {
  it('when one rate differs', () => {
    expect(sections([...FLAT, fee('NE', MOMO, { percent: 14 })])[0]?.uniform).toBeNull();
  });

  it('when one note differs', () => {
    expect(sections([...FLAT.map((line) => ({ ...line, note: 'Same everywhere.' })), fee('NE', MOMO, { note: 'Only here.' })])[0]?.uniform).toBeNull();
  });

  it('when one payer, one cap or one plan differs', () => {
    expect(sections([...FLAT, fee('NE', MOMO, { payer: 'customer' })])[0]?.uniform).toBeNull();
    expect(sections([...FLAT, fee('NE', MOMO, { cap: { amount: 1, currency: 'XOF' } })])[0]?.uniform).toBeNull();
    expect(sections([...FLAT, fee('NE', MOMO, { plan: 'Pro' })])[0]?.uniform).toBeNull();
  });

  it('when a card names where it comes from', () => {
    expect(sections([fee('TG', CARD, { card_origin: 'local' }), fee('BJ', CARD, { card_origin: 'local' })])[0]?.uniform).toBeNull();
  });

  it('when the sheet holds a private rate, whatever the direction', () => {
    const sources = { evidence: SOURCE, merchant: { ...SOURCE, kind: 'integrator_evidence' } };
    const [section] = sections([...FLAT, fee('NE', MOMO, { source: 'merchant', note: 'Read from a merchant account.' })], sources);

    expect(section?.uniform).toBeNull();
  });

  it('when only one country is priced: a single card already says it all', () => {
    expect(sections([fee('TG', MOMO), fee('TG', CARD)])[0]?.uniform).toBeNull();
  });
});

describe('every fact of a fee decides uniformity', () => {
  const EUR = { amount: 100, currency: 'EUR' };

  /** The base fee carries each optional fact; the odd one out changes exactly one of them. */
  const BASE = { vat_included: false, fixed: { amount: 100, currency: 'XOF' }, minimum: { amount: 50, currency: 'XOF' }, cap: { amount: 5000, currency: 'XOF' }, band: { to: { amount: 10000, currency: 'XOF' } }, starting_rate: true, approximate: true, restricted_to: 'merchant_app', plan: 'Pro', plan_is_processor: true };

  const DIFFERENCES: Array<[string, object]> = [
    ['percent', { percent: 14 }],
    ['VAT', { vat_included: true }],
    ['payer', { payer: 'customer' }],
    ['fixed amount', { fixed: { amount: 150, currency: 'XOF' } }],
    ['currency of the fixed amount', { fixed: EUR }],
    ['floor', { minimum: { amount: 60, currency: 'XOF' } }],
    ['cap', { cap: { amount: 6000, currency: 'XOF' } }],
    ['band', { band: { to: { amount: 20000, currency: 'XOF' } } }],
    ['starting rate', { starting_rate: undefined }],
    ['approximate rate', { approximate: undefined }],
    ['restriction', { restricted_to: undefined }],
    ['plan', { plan: 'Lite' }],
    ['processor plan', { plan_is_processor: undefined }],
    ['note', { note: 'Only here.' }],
  ];

  const lines = (odd: object): object[] => [fee('TG', MOMO, BASE), fee('BJ', MOMO, BASE), fee('SN', MOMO, { ...BASE, ...odd })];

  it('is uniform when nothing differs', () => {
    expect(sections(lines({}))[0]?.uniform).not.toBeNull();
  });

  it.each(DIFFERENCES)('is not uniform when the %s differs on one line', (_name, odd) => {
    expect(sections(lines(odd))[0]?.uniform).toBeNull();
  });
});
