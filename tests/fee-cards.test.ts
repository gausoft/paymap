import { describe, expect, it } from 'vitest';

import { feeCards } from '../src/lib/fee-cards';
import type { FeeColumn, FeeLine, FeeTab } from '../src/lib/site-types';

function column(label: string, extra: Partial<FeeColumn> = {}): FeeColumn {
  return { label, method: { kind: 'mobile_money' }, origin: '', own: false, detail: '', marks: [], ...extra };
}

function price(text: string, marks: number[] = []): FeeLine {
  return { text, detail: '', marks };
}

function tab(columns: FeeColumn[], cells: FeeLine[][]): FeeTab {
  return { label: '', columns, rows: [{ country: 'CI', marks: [], cells }], common: '', note: null, footnotes: [] };
}

describe('feeCards', () => {
  it('puts the methods of a country that cost the same on one line, in column order', () => {
    const [card] = feeCards(tab([column('Wave'), column('Card'), column('MTN')], [[price('1.95%')], [price('3.2%')], [price('1.95%')]]));

    expect(card?.lines.map((line) => [line.columns.map((entry) => entry.label), line.prices.map((entry) => entry.text)])).toEqual([
      [['Wave', 'MTN'], ['1.95%']],
      [['Card'], ['3.2%']],
    ]);
  });

  it('keeps apart the same price when its note or column detail differs', () => {
    const [card] = feeCards(
      tab([column('A'), column('B'), column('C', { detail: 'VAT excluded' })], [[price('2%', [1])], [price('2%')], [price('2%')]]),
    );

    expect(card?.lines).toHaveLength(3);
  });

  it('leaves out a method without fee in that country', () => {
    const [card] = feeCards(tab([column('A'), column('B')], [[price('1%')], []]));

    expect(card?.lines.map((line) => line.columns.map((entry) => entry.label))).toEqual([['A']]);
  });
});

describe('feeCards, what never shares a line', () => {
  it('keeps apart branded cards of different origins and the provider own fee', () => {
    const visa = { kind: 'card', brand: 'visa' } as const;
    const columns = [
      column('Visa · International', { method: visa, origin: 'International' }),
      column('Visa · Local', { method: visa, origin: 'Local' }),
      column('Fee', { own: true }),
      column('Local cards', { method: { kind: 'card' }, origin: 'Local' }),
      column('International cards', { method: { kind: 'card' }, origin: 'International' }),
    ];
    const [card] = feeCards(tab(columns, columns.map(() => [price('2%')])));

    expect(card?.lines.map((line) => line.columns.map((entry) => entry.label))).toEqual([
      ['Visa · International'],
      ['Visa · Local'],
      ['Fee'],
      ['Local cards', 'International cards'],
    ]);
  });
});
