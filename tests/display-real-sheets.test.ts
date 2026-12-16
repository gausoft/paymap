import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { feeSections } from '../src/lib/fee-sheet';
import { sayNotesOnce } from '../src/lib/settlement-notes';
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
  it.each(['seerbit', 'novasend', 'pawapay'])('never names a label that another note shares, in %s', (slug) => {
    for (const locale of LOCALES) {
      const strings = providerStrings(locale);
      const facts = settlementFacts(sheet(slug), strings);
      const { facts: kept } = sayNotesOnce(facts, strings);
      const moved = facts.filter((_, index) => kept[index]?.note === undefined && facts[index]?.note !== undefined);

      for (const fact of moved) {
        const others = facts.filter((other) => other.label === fact.label && other.note !== fact.note);

        expect(others).toEqual([]);
      }
    }
  });
});
