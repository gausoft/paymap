import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { sayNotesOnce } from '../src/lib/settlement-notes';
import type { Fact } from '../src/lib/site-types';

const ROWS: Fact[] = [
  { label: 'Senegal', value: '1 day', note: 'Paid on working days.' },
  { label: 'Togo', value: '2 days', note: 'Paid on working days.' },
  { label: 'Benin', value: '3 days', note: 'Only for banks.' },
  { label: 'Niger', value: '4 days' },
];

describe('sayNotesOnce for settlements', () => {
  it('says a repeated note once, naming the rows it concerns, and keeps the other notes', () => {
    const { facts, common } = sayNotesOnce(ROWS, PROVIDER_EN);

    expect(common).toEqual(['Paid on working days. Applies to: Senegal, Togo.']);
    expect(facts.map((fact) => fact.note)).toEqual([undefined, undefined, 'Only for banks.', undefined]);
  });

  it('says every delay listed when each row carries the note', () => {
    const rows = ROWS.slice(0, 2);

    expect(sayNotesOnce(rows, PROVIDER_EN).common).toEqual(['Paid on working days. Applies to every delay listed.']);
    expect(sayNotesOnce(rows, PROVIDER_FR).common).toEqual(['Paid on working days. S’applique à tous les délais listés.']);
  });

  it('leaves rows with distinct notes alone', () => {
    const rows = ROWS.slice(2);

    expect(sayNotesOnce(rows, PROVIDER_EN)).toEqual({ facts: rows, common: [] });
  });
});

describe('sayNotesOnce when two statements share a label', () => {
  const ROWS: Fact[] = [
    { label: 'Senegal', value: '1 day', note: 'Per the pricing page.' },
    { label: 'Senegal', value: '2 days', note: 'Per the help page.' },
    { label: 'Togo', value: '1 day', note: 'Per the pricing page.' },
    { label: 'Benin', value: '1 day', note: 'Per the pricing page.' },
  ];

  it('keeps the notes on their lines, since the label would point at both statements', () => {
    expect(sayNotesOnce(ROWS, PROVIDER_EN)).toEqual({ facts: ROWS, common: [] });
  });

  it('keeps a note when a row of the same label has none', () => {
    const rows: Fact[] = [{ label: 'Togo', value: '1 day', note: 'Same.' }, { label: 'Benin', value: '1 day', note: 'Same.' }, { label: 'Benin', value: '2 days' }];

    expect(sayNotesOnce(rows, PROVIDER_EN).common).toEqual([]);
  });
});
