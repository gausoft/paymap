import { describe, expect, it } from 'vitest';

import { dataText } from '../src/i18n/data-text';
import { providerStrings } from '../src/i18n/translate';
import { feeSectionViews } from '../src/lib/fee-view';
import type { FeeSectionView } from '../src/lib/fee-view-types';
import { processorPrices } from '../src/lib/processor-prices';
import { dataRoot, loadSite } from '../src/lib/site-data';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const MTN = { kind: 'mobile_money', brand: 'mtn-momo' } as const;
const MOOV = { kind: 'mobile_money', brand: 'moov-money' } as const;
const MOBILE = { kind: 'mobile_money' } as const;

const site = loadSite(dataRoot());
const strings = providerStrings('en');

function views(fees: object[], methods: object[] = []): FeeSectionView[] {
  const coverage = [{ country: 'CI', collection: true, methods, currencies: ['XOF'], source: 'pricing' }];
  const filled = fees.map((fee) => ({ country: 'CI', direction: 'collection', method: MTN, source: 'pricing', ...fee }));

  return feeSectionViews(providerSchema.parse(provider({ sources: { pricing: SOURCE }, coverage, fees: filled })), site.lookups, strings);
}

const lines = (sections: FeeSectionView[]) => sections[0]?.cards[0]?.blocks.flatMap((block) => block.lines) ?? [];
const xof = (amount: number) => ({ amount, currency: 'XOF' });

describe('schedules by amount', () => {
  it('sums a schedule up in one line, its bands folded', () => {
    const [line, ...others] = lines(views([{ percent: 1, band: { to: xof(100) } }, { percent: 1, fixed: xof(5), band: { from: xof(101) } }]));

    expect(others).toEqual([]);
    expect(line?.rate).toBe('From 1 %');
    expect(line?.tiers).toEqual([{ band: 'Up to 100 XOF', rate: '1 %' }, { band: 'From 101 XOF', rate: '1 % + 5 XOF' }]);
  });

  it('gives the span of fixed fees, and no figure when bands mix both kinds', () => {
    expect(lines(views([{ fixed: xof(10), band: { to: xof(100) } }, { fixed: xof(50), band: { from: xof(101) } }]))[0]?.rate).toBe('10 to 50 XOF');
    expect(lines(views([{ fixed: xof(10), band: { to: xof(100) } }, { percent: 1, band: { from: xof(101) } }]))[0]?.rate).toBe('By amount');
  });
});

describe('notes of a card', () => {
  it('folds a note with the method it is about', () => {
    const card = views([{ percent: 1, note: 'Only on weekdays.' }, { percent: 2, method: MOOV }])[0]?.cards[0];

    expect(card?.notes.map((note) => [note.text, note.methods?.map((reach) => reach.chip)])).toEqual([['Only on weekdays.', [{ kind: 'method', method: MTN }]]]);
    expect(card?.blocks[0]?.lines.every((line) => line.text === '')).toBe(true);
  });

  it('keeps in view a note that alone tells two prices of a method apart', () => {
    expect(lines(views([{ percent: 1, note: 'First year.' }, { percent: 2, note: 'Later.' }])).map((line) => line.text)).toEqual(['First year.', 'Later.']);
  });

  it('keeps who a rate is for in view', () => {
    expect(lines(views([{ percent: 1, restricted_to: 'in_person' }, { percent: 2 }])).map((line) => line.restriction)).toEqual(['In person', undefined]);
  });
});

describe('one price for mobile money', () => {
  it('names each operator the provider collects from in the country, and says so', () => {
    const [section] = views([{ percent: 2, method: MOBILE }], [MTN, MOOV]);

    expect(lines([section as FeeSectionView]).map((line) => [line.chips, line.rate])).toEqual([MTN, MOOV].map((method) => [[{ kind: 'method', method }], '2 %']));
    expect(section?.notes.at(-1)?.text).toBe(strings.fees.operatorsNamed);
  });

  it('keeps a lowest price on one line, and leaves out an operator with its own price', () => {
    expect(lines(views([{ percent: 2, method: MOBILE, starting_rate: true }], [MTN, MOOV]))).toHaveLength(1);
    expect(lines(views([{ percent: 1 }, { percent: 2, method: MOBILE }], [MTN, MOOV])).map((line) => line.chips)).toEqual([[{ kind: 'method', method: MTN }], [{ kind: 'method', method: MOOV }]]);
  });

  it('stays unnamed when no source names an operator', () => {
    expect(lines(views([{ percent: 2, method: MOBILE }]))[0]?.chips).toEqual([{ kind: 'method', method: MOBILE }]);
  });
});

describe('published sheets', () => {
  it.each(['en', 'fr'] as const)('loses no note in %s: each one is folded, in view, or beside a uniform rate', (locale) => {
    const page = providerStrings(locale);
    const missing = site.published.flatMap((sheet) => {
      const shown = JSON.stringify(processorPrices(sheet, site.lookups, page) ?? feeSectionViews(sheet, site.lookups, page));

      return sheet.fees.filter((fee) => fee.note !== undefined && !shown.includes(JSON.stringify(dataText(locale, fee.note)).slice(1, -1))).map((fee) => `${sheet.slug}: ${fee.note}`);
    });

    expect(missing).toEqual([]);
  });

  it('says when only part of a card was read from a merchant account', () => {
    const sheet = site.published.find(({ slug }) => slug === 'saspay');
    const cards = sheet === undefined ? [] : feeSectionViews(sheet, site.lookups, strings)[0]?.cards;

    expect(cards?.find(({ country }) => country === 'CI')?.fromAccount).toBe('some');
    expect(cards?.find(({ country }) => country === 'SN')?.fromAccount).toBe('none');
  });
});
