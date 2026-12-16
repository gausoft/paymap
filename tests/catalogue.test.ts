import { describe, expect, it } from 'vitest';

import { badgeTone, catalogueEntries, catalogueFamilies } from '../src/lib/catalogue';
import { EMPTY_QUERY } from '../src/lib/catalogue-address';
import { TONES } from '../src/lib/catalogue-constants';
import { filterCatalogue } from '../src/lib/catalogue-filter';
import type { CatalogueEntry, CatalogueQuery } from '../src/lib/catalogue-types';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { LICENCE, SOURCE } from './fixtures/records';

const ALL: CatalogueQuery = EMPTY_QUERY;

const ENTRIES: CatalogueEntry[] = catalogueEntries([
  providerSchema.parse(
    provider({
      slug: 'zeta-wallet',
      name: 'Zeta Wallet',
      families: ['wallet'],
      sources: { evidence: SOURCE },
      coverage: [{ country: 'KE', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['KES'], source: 'evidence' }],
    }),
  ),
  providerSchema.parse(
    provider({
      slug: 'alpha-pay',
      name: 'Alpha Pay',
      families: ['switch', 'aggregator'],
      sources: { evidence: SOURCE, register: SOURCE },
      licences: [LICENCE, { ...LICENCE, country: 'SN' }],
      coverage: [
        { country: 'CI', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' },
        { country: 'SN', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' },
        { country: 'SN', methods: [{ kind: 'bank_transfer' }], currencies: ['XOF'], source: 'evidence' },
      ],
    }),
  ),
  providerSchema.parse(provider({ slug: 'pay-zen', name: 'Pay Zen', families: ['aggregator'] })),
], new Map([['pay-zen', '/logos/pay-zen-mark.svg']]), (slug) => `/providers/${slug}`, new Set(['pay-zen']));

function slugs(query: Partial<CatalogueQuery>): string[] {
  return filterCatalogue(ENTRIES, { ...ALL, ...query }).matches.map((entry) => entry.slug);
}

describe('catalogueEntries', () => {
  it('counts distinct covered countries and regulators', () => {
    expect(ENTRIES[1]).toMatchObject({ countries: 2, regulators: ['bceao'], initial: 'A', href: '/providers/alpha-pay' });
  });

  it('lists families in the filter order', () => {
    expect(ENTRIES[1]?.families).toEqual(['aggregator', 'switch']);
  });

  it('uses the square logo when one is published, the letter otherwise', () => {
    expect(ENTRIES[2]?.mark).toBe('/logos/pay-zen-mark.svg');
    expect(ENTRIES[1]?.mark).toBeUndefined();
  });

  it('flags a round logo so the card draws it inside the tile', () => {
    expect(ENTRIES[2]?.round).toBe(true);
    expect(ENTRIES[1]?.round).toBe(false);
  });

  it('leaves out what the record does not source', () => {
    expect(ENTRIES[2]).toMatchObject({ countries: 0, regulators: [] });
  });
});

describe('badgeTone', () => {
  it('gives the same name the same tone, within the stylesheet range', () => {
    expect(badgeTone('Alpha Pay')).toBe(badgeTone('Alpha Pay'));
    expect(badgeTone('Alpha Pay')).toBeLessThan(TONES);
  });
});

describe('catalogueFamilies', () => {
  it('offers only families that have a provider', () => {
    expect(catalogueFamilies(ENTRIES)).toEqual(['aggregator', 'wallet', 'switch']);
  });
});

describe('filterCatalogue', () => {
  it('orders by covered countries, then by name, by default', () => {
    expect(slugs({})).toEqual(['alpha-pay', 'zeta-wallet', 'pay-zen']);
    expect(slugs({ sort: 'countries' })).toEqual(slugs({}));
  });

  it('orders by name when asked', () => {
    expect(slugs({ sort: 'name' })).toEqual(['alpha-pay', 'pay-zen', 'zeta-wallet']);
  });

  it('keeps one family', () => {
    expect(slugs({ family: 'aggregator' })).toEqual(['alpha-pay', 'pay-zen']);
  });

  it('matches the start of each word, ignoring case and accents', () => {
    expect(slugs({ text: 'PAY' })).toEqual(['alpha-pay', 'pay-zen']);
    expect(slugs({ text: 'zét' })).toEqual(['zeta-wallet']);
    expect(slugs({ text: 'zé', sort: 'name' })).toEqual(['pay-zen', 'zeta-wallet']);
    expect(slugs({ text: 'ay' })).toEqual([]);
  });

  it('combines the family and the text', () => {
    expect(slugs({ family: 'wallet', text: 'pay' })).toEqual([]);
  });
});
