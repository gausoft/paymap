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
  unions: new Map(),
  marks: new Map(),
  roundMarks: new Set(),
  brandBadges: new Map(),
  methodBadges: new Map(),
};

const MOMO = { kind: 'mobile_money', brand: 'mtn-momo' };
const CARD = { kind: 'card' };
const WALLET = { kind: 'wallet', brand: 'wave' };
const BANK = { kind: 'bank_transfer' };

function fee(country: string, method: object, percent: number, extra: object = {}): object {
  return { country, method, direction: 'collection', percent, payer: 'merchant', source: 'evidence', ...extra };
}

function section(fees: object[]): FeeSection {
  const record = providerSchema.parse(provider({ slug: 'two-pay', sources: { evidence: SOURCE }, fees }));

  return feeSections(record, LOOKUPS, PROVIDER_EN)[0] as FeeSection;
}

describe('a note repeated inside a country', () => {
  const lines = section([
    fee('TG', MOMO, 1, { note: 'By volume.' }),
    fee('TG', CARD, 2, { note: 'Own note.' }),
    fee('TG', WALLET, 3, { note: 'By volume.' }),
    fee('TG', BANK, 4),
  ]).cards[0]?.blocks[0]?.lines ?? [];

  it('is said once above the lines it covers, which stand side by side in the order of first appearance', () => {
    expect(lines.map((line) => line.rate)).toEqual(['1 %', '3 %', '2 %', '4 %']);
    expect(lines.map((line) => line.groupNote)).toEqual(['By volume.', undefined, undefined, undefined]);
    expect(lines.map((line) => line.grouped)).toEqual([true, true, undefined, undefined]);
  });

  it('is not written again on the lines of the group, which keep the rest of what they say', () => {
    expect(lines.map((line) => line.shown)).toEqual(['', '', undefined, undefined]);
  });

  it('leaves a line with its own note, or none, as it was', () => {
    expect(lines[2]?.note).toBe('Own note.');
    expect(lines[3]?.note).toBe('');
  });
});

describe('a note repeated in several countries', () => {
  const repeated = [
    fee('TG', MOMO, 1, { note: 'Rate by volume.' }),
    fee('TG', CARD, 2, { note: 'Own note.' }),
    fee('BJ', MOMO, 1, { note: 'Rate by volume.' }),
    fee('SN', WALLET, 3, { note: 'Rate by volume.' }),
    fee('SN', CARD, 2),
  ];

  it('moves above the cards with the methods and the countries it concerns', () => {
    const [group] = section(repeated).groups;

    expect(group?.note).toBe('Rate by volume.');
    expect(group?.methods.map((reach) => [reach.chip?.kind === 'method' ? reach.chip.method.brand : 'card', reach.countries, reach.everywhere])).toEqual([
      ['mtn-momo', ['TG', 'BJ'], false],
      ['wave', ['SN'], false],
    ]);
  });

  it('says every country listed when each card has a line with it', () => {
    const both = section([fee('TG', MOMO, 1, { note: 'Rate by volume.' }), fee('TG', CARD, 2), fee('BJ', MOMO, 1, { note: 'Rate by volume.' }), fee('BJ', CARD, 2)]);

    expect(both.groups[0]?.methods.map((reach) => reach.everywhere)).toEqual([true]);
  });

  it('moves what every fee of a country shares above the cards, naming the countries', () => {
    const shared = section([fee('TG', MOMO, 1, { note: 'Rate by volume.' }), fee('TG', CARD, 2, { note: 'Rate by volume.' }), fee('BJ', MOMO, 1, { note: 'Rate by volume.' }), fee('BJ', CARD, 2, { note: 'Rate by volume.' }), fee('SN', MOMO, 1)]);

    expect(shared.groups.map((group) => [group.note, group.methods[0]?.chip, group.methods[0]?.countries])).toEqual([['Rate by volume.', null, ['TG', 'BJ']]]);
    expect(shared.cards.map((card) => card.commonShown ?? card.common)).toEqual(['', '', '']);
  });

  it('keeps the note as data on the lines, so the report form still tells them apart', () => {
    const lines = section(repeated).cards.flatMap((card) => card.blocks.flatMap((block) => block.lines));

    expect(lines.filter((line) => line.shown !== undefined)).toHaveLength(3);
    expect(lines.filter((line) => line.shown !== undefined).every((line) => line.note.endsWith('Rate by volume.'))).toBe(true);
  });

  it('keeps a note found in a single country on its own line', () => {
    const only = section([fee('TG', MOMO, 1, { note: 'Only here.' }), fee('BJ', MOMO, 1)]);

    expect(only.groups).toEqual([]);
    expect(only.cards[0]?.blocks[0]?.lines[0]?.shown).toBeUndefined();
  });
});

describe('a sheet without repeated notes', () => {
  it('has nothing above its cards and no line to hold back', () => {
    const plain = section([fee('TG', MOMO, 1, { note: 'A.' }), fee('TG', CARD, 2, { note: 'B.' }), fee('BJ', MOMO, 3, { note: 'C.' }), fee('BJ', CARD, 4)]);
    const lines = plain.cards.flatMap((card) => card.blocks.flatMap((block) => block.lines));

    expect(plain.groups).toEqual([]);
    expect(plain.uniform).toBeNull();
    expect(lines.some((line) => line.shown !== undefined || line.groupNote !== undefined)).toBe(false);
  });
});

describe('a note is said in one group only', () => {
  it('whether a country shares it on every fee or only on some lines', () => {
    const mixed = section([
      fee('TG', MOMO, 1, { note: 'Rate by volume.' }),
      fee('TG', CARD, 2, { note: 'Rate by volume.' }),
      fee('BJ', MOMO, 1, { note: 'Rate by volume.' }),
      fee('BJ', CARD, 2, { note: 'Rate by volume.' }),
      fee('SN', MOMO, 1, { note: 'Rate by volume.' }),
      fee('SN', CARD, 2),
    ]);

    expect(mixed.groups.map((group) => group.note)).toEqual(['Rate by volume.']);
    expect(mixed.groups[0]?.methods.flatMap((reach) => reach.countries).sort()).toEqual(['BJ', 'SN', 'TG']);
  });
});

describe('a note that qualifies a precise rate', () => {
  const PRECISE: Array<[string, object]> = [
    ['band', { band: { to: { amount: 10000, currency: 'XOF' } } }],
    ['floor', { minimum: { amount: 50, currency: 'XOF' } }],
    ['cap', { cap: { amount: 5000, currency: 'XOF' } }],
    ['starting rate', { starting_rate: true }],
    ['approximate rate', { approximate: true }],
    ['restriction', { restricted_to: 'merchant_app' }],
  ];

  it.each(PRECISE)('never leaves its line when it carries a %s', (_name, extra) => {
    const shown = section([fee('TG', MOMO, 1, { note: 'Rate by volume.', ...extra }), fee('BJ', MOMO, 1, { note: 'Rate by volume.', ...extra }), fee('SN', CARD, 3)]);
    const lines = shown.cards.flatMap((card) => card.blocks.flatMap((block) => block.lines));

    expect(shown.groups).toEqual([]);
    expect(lines.every((line) => line.shown === undefined && line.groupNote === undefined)).toBe(true);
  });

  it('stays on its country card when one fee of the country is precise', () => {
    const shown = section([fee('TG', MOMO, 1, { note: 'Same.' }), fee('TG', CARD, 2, { note: 'Same.', cap: { amount: 5000, currency: 'XOF' } }), fee('BJ', MOMO, 1, { note: 'Same.' }), fee('BJ', CARD, 2, { note: 'Same.' })]);

    expect(shown.groups.flatMap((group) => group.methods.flatMap((reach) => reach.countries))).not.toContain('TG');
  });
});
