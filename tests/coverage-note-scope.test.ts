import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { coverageNoteScope } from '../src/lib/coverage-note-scope';
import { coverageView } from '../src/lib/site-coverage';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const MOMO = { kind: 'mobile_money', brand: 'mtn-momo' };

function entry(country: string, note?: string): object {
  return { country, collection: true, methods: [MOMO], currencies: ['XOF'], source: 'terms', ...(note === undefined ? {} : { note }) };
}

function view(entries: object[]): ReturnType<typeof coverageView> {
  return coverageView(providerSchema.parse(provider({ sources: { terms: SOURCE }, coverage: entries })));
}

describe('coverageNoteScope', () => {
  it('names the countries of a note found on some of the entries', () => {
    const shown = view([entry('TG', 'Read in the terms.'), entry('BJ', 'Read in the terms.'), entry('SN')]);

    expect(shown.notes).toEqual(['Read in the terms.']);
    expect(coverageNoteScope(shown.scopes[0], shown.rows.length, PROVIDER_EN)).toBe('Applies to: Togo, Benin.');
    expect(coverageNoteScope(shown.scopes[0], shown.rows.length, PROVIDER_FR)).toBe('S’applique à : Togo, Bénin.');
  });

  it('says every country listed when each entry carries it', () => {
    const shown = view([entry('TG', 'Read in the terms.'), entry('BJ', 'Read in the terms.')]);

    expect(coverageNoteScope(shown.scopes[0], shown.rows.length, PROVIDER_EN)).toBe('Applies to all countries listed.');
  });

  it('adds nothing to a note of a single entry, or on a sheet of a single country', () => {
    const single = view([entry('TG', 'Only here.'), entry('BJ')]);
    const alone = view([entry('TG', 'Same.'), { ...entry('TG', 'Same.'), payout: true }]);

    expect(coverageNoteScope(single.scopes[0], single.rows.length, PROVIDER_EN)).toBe('');
    expect(coverageNoteScope(alone.scopes[0], alone.rows.length, PROVIDER_EN)).toBe('');
  });
});
