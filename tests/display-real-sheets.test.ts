import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { feeSections } from '../src/lib/fee-sheet';
import { settlementNotes, unclearDelays } from '../src/lib/settlement-notes';
import { settlementFacts } from '../src/lib/site-settlements';
import { dataRoot, loadSite } from '../src/lib/site-data';

const site = loadSite(dataRoot());
const LOCALES = ['en', 'fr'] as const;

function sheet(slug: string): (typeof site.published)[number] {
  return site.published.find((entry) => entry.slug === slug) as (typeof site.published)[number];
}

describe('notes said once, on the published sheets', () => {
  it.each(['pawapay', 'cinetpay', 'geniuspay', 'genuka-pay', 'joonapay'])('says a note in a single group in every direction of %s', (slug) => {
    for (const locale of LOCALES) {
      for (const section of feeSections(sheet(slug), site.lookups, providerStrings(locale))) {
        const notes = section.groups.map((group) => group.note);

        expect(new Set(notes).size).toBe(notes.length);
      }
    }
  });

  it('holds for every published sheet', () => {
    const repeated = site.published.flatMap((provider) =>
      feeSections(provider, site.lookups, providerStrings('en')).filter((section) => new Set(section.groups.map((group) => group.note)).size !== section.groups.length),
    );

    expect(repeated).toEqual([]);
  });

  it.each(['fedapay', 'geniuspay', 'hubtel', 'clickpesa'])('keeps the note of a precise rate on its line in %s', (slug) => {
    for (const section of feeSections(sheet(slug), site.lookups, providerStrings('en'))) {
      const precise = section.cards.flatMap((card) => card.blocks.flatMap((block) => block.lines)).filter((line) => line.precise === true);

      expect(precise.every((line) => line.shown === undefined && line.groupNote === undefined)).toBe(true);
    }
  });
});

describe('settlement notes, on the published sheets', () => {
  it('keeps every note of every sheet, each said once', () => {
    for (const provider of site.published) {
      const facts = settlementFacts(provider, providerStrings('fr'));
      const written = new Set(facts.flatMap((fact) => (fact.note === undefined ? [] : [fact.note])));

      const inView = [...unclearDelays(facts)].map((fact) => fact.note);

      expect(new Set([...settlementNotes(facts).map((note) => note.text), ...inView])).toEqual(written);
    }
  });
});
