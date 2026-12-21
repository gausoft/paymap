import { describe, expect, it } from 'vitest';

import { settlementNotes, unclearDelays } from '../src/lib/settlement-notes';
import type { SettlementFact } from '../src/lib/settlement-types';

function row(country: string | undefined, value: string, note?: string): SettlementFact {
  const base = { label: country ?? 'To your bank account', value, country, destination: 'To your bank account', delay: { lead: '', figure: value, unit: '' }, tags: [] };

  return note === undefined ? base : { ...base, note };
}

describe('settlementNotes', () => {
  it('says a repeated note once, with the flags of its countries', () => {
    const rows = [row('SN', '1 day', 'Paid on working days.'), row('TG', '2 days', 'Paid on working days.'), row('BJ', '3 days', 'Only for banks.'), row('NE', '4 days')];

    expect(settlementNotes(rows)).toEqual([
      { text: 'Paid on working days.', countries: ['SN', 'TG'] },
      { text: 'Only for banks.', countries: ['BJ'] },
    ]);
  });

  it('names no delay when every one carries the note', () => {
    expect(settlementNotes([row('SN', '1 day', 'Same.'), row('TG', '2 days', 'Same.')])).toEqual([{ text: 'Same.' }]);
  });

  it('names the delay when a flag would point at two statements', () => {
    const rows = [row('SN', '1 day', 'Per the pricing page.'), row('SN', '2 days', 'Per the help page.')];

    expect(settlementNotes(rows.map((entry, index) => ({ ...entry, destination: `Account ${index}` })))).toEqual([
      { text: 'Per the pricing page.', about: 'SN (1 day)' },
      { text: 'Per the help page.', about: 'SN (2 days)' },
    ]);
  });

  it('keeps in view the notes that alone tell two delays apart', () => {
    const rows = [row('SN', '1 day', 'By ACH.'), row('SN', 'Instant', 'By RTGS, on working days.'), row('TG', '2 days', 'On request.')];

    expect([...unclearDelays(rows)]).toEqual(rows.slice(0, 2));
    expect(settlementNotes(rows)).toEqual([{ text: 'On request.', countries: ['TG'] }]);
  });

  it('names a delay that states no country', () => {
    const rows = [row(undefined, '1 day', 'On request.'), row('TG', '2 days')];

    expect(settlementNotes(rows)).toEqual([{ text: 'On request.', about: 'To your bank account (1 day)' }]);
  });
});
