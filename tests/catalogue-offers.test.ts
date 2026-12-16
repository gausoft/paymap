import { describe, expect, it } from 'vitest';

import { catalogueEntries } from '../src/lib/catalogue';
import { addressSearch, EMPTY_QUERY, readAddress } from '../src/lib/catalogue-address';
import { catalogueChips, withoutChip } from '../src/lib/catalogue-chips';
import { filterCatalogue } from '../src/lib/catalogue-filter';
import type { CatalogueEntry, CatalogueLabels, CatalogueQuery } from '../src/lib/catalogue-types';
import { wishParam } from '../src/lib/offer-address';
import { answersChoice, offerKeys, parseMethodKey, parseProfile } from '../src/lib/offer-match';
import { tidyWishes, withCountry } from '../src/lib/offer-wishes';
import { providerSchema } from '../src/schema/provider';
import type { Provider } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const ORANGE = { kind: 'mobile_money', brand: 'orange-money' } as const;

const OPEN_PAY: Provider = providerSchema.parse(
  provider({
    slug: 'open-pay',
    name: 'Open Pay',
    sources: { evidence: SOURCE },
    onboarding: { individuals_allowed: { value: true, source: 'evidence' } },
    coverage: [
      { country: 'CI', methods: [ORANGE, { kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' },
      { country: 'SN', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], collection: false, source: 'evidence' },
    ],
  }),
);

const FIRM_PAY: Provider = providerSchema.parse(
  provider({
    slug: 'firm-pay',
    name: 'Firm Pay',
    sources: { evidence: SOURCE },
    onboarding: { individuals_allowed: { value: false, source: 'evidence' } },
    coverage: [{ country: 'CI', methods: [ORANGE], currencies: ['XOF'], source: 'evidence' }],
  }),
);

const CARD_ONLY: Provider = providerSchema.parse(
  provider({
    slug: 'card-only',
    name: 'Card Only',
    sources: { evidence: SOURCE },
    coverage: [{ country: 'CI', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' }],
  }),
);

const ENTRIES: CatalogueEntry[] = catalogueEntries([OPEN_PAY, FIRM_PAY, CARD_ONLY], new Map(), (slug) => `/providers/${slug}`);

const LABELS: CatalogueLabels = {
  brands: { 'orange-money': 'Orange Money' },
  methods: {
    card: 'Card', mobile_money: 'Mobile money', wallet: 'Wallet', bank_transfer: 'Bank transfer', ussd: 'USSD', qr: 'QR code',
    virtual_account: 'Virtual account', direct_debit: 'Direct debit', cash: 'Cash', apple_pay: 'Apple Pay', google_pay: 'Google Pay',
  },
  individual: 'Individual',
};

const CARD = { kind: 'card' } as const;

function result(query: Partial<CatalogueQuery>): { slugs: string[]; answered: number } {
  const { matches, answered } = filterCatalogue(ENTRIES, { ...EMPTY_QUERY, ...query });

  return { slugs: matches.map((entry) => entry.slug), answered };
}

function slugs(query: Partial<CatalogueQuery>): string[] {
  return result(query).slugs;
}

describe('offerKeys', () => {
  it('gives a branded method both its kind and its brand, and skips coverage without collection', () => {
    expect(offerKeys(OPEN_PAY).sort()).toEqual(['CI:card', 'CI:card.visa', 'CI:mobile_money', 'CI:mobile_money.orange-money']);
  });

  it('skips coverage whose source only describes payouts, keeps coverage that says both', () => {
    const payouts = providerSchema.parse(
      provider({
        slug: 'payout-pay',
        name: 'Payout Pay',
        sources: { evidence: SOURCE },
        coverage: [
          { country: 'CI', payout: true, methods: [{ kind: 'bank_transfer' }], currencies: ['XOF'], source: 'evidence' },
          { country: 'NG', payout: true, collection: true, methods: [{ kind: 'bank_transfer' }], currencies: ['NGN'], source: 'evidence' },
        ],
      }),
    );

    expect(offerKeys(payouts)).toEqual(['NG:bank_transfer']);
  });

  it('is carried by the catalogue entry, with the onboarding answer', () => {
    expect(ENTRIES[0]).toMatchObject({ individuals: true });
    expect(ENTRIES[1]).toMatchObject({ individuals: false, offers: ['CI:mobile_money', 'CI:mobile_money.orange-money'] });
    expect(ENTRIES[2]).toMatchObject({ individuals: false });
  });
});

describe('parseMethodKey and parseProfile', () => {
  it('reads a kind, or a kind and a brand', () => {
    expect(parseMethodKey('card')).toEqual({ kind: 'card' });
    expect(parseMethodKey('mobile_money.orange-money')).toEqual(ORANGE);
  });

  it('rejects an unknown kind, an empty brand and an extra part', () => {
    expect(parseMethodKey('cheque')).toBeNull();
    expect(parseMethodKey('mobile_money.')).toBeNull();
    expect(parseMethodKey('mobile_money.orange-money.ci')).toBeNull();
  });

  it('knows only the two profiles', () => {
    expect(parseProfile('individual')).toBe('individual');
    expect(parseProfile('freelance')).toBeNull();
  });
});

describe('answersChoice', () => {
  it('requires the exact brand, or any method of a kind', () => {
    const offers = offerKeys(OPEN_PAY);

    expect(answersChoice(offers, true, { country: 'CI', method: ORANGE, profile: 'company' })).toBe(true);
    expect(answersChoice(offers, true, { country: 'CI', method: { kind: 'mobile_money', brand: 'wave' }, profile: 'company' })).toBe(false);
    expect(answersChoice(offers, true, { country: 'SN', method: { kind: 'card' }, profile: 'company' })).toBe(false);
  });

  it('keeps only providers open to individuals for the individual profile', () => {
    const choice = { country: 'CI', method: ORANGE, profile: 'individual' } as const;

    expect(answersChoice(offerKeys(OPEN_PAY), true, choice)).toBe(true);
    expect(answersChoice(offerKeys(FIRM_PAY), false, choice)).toBe(false);
  });
});

describe('filterCatalogue by offer', () => {
  it('keeps every provider collecting in a country, with any method', () => {
    expect(slugs({ sort: 'name', wishes: [{ country: 'CI', method: null }] })).toEqual(['card-only', 'firm-pay', 'open-pay']);
    expect(slugs({ wishes: [{ country: 'SN', method: null }] })).toEqual([]);
  });

  it('narrows to a method in that country', () => {
    expect(slugs({ sort: 'name', wishes: [{ country: 'CI', method: ORANGE }] })).toEqual(['firm-pay', 'open-pay']);
    expect(slugs({ sort: 'name', wishes: [{ country: 'CI', method: CARD }] })).toEqual(['card-only', 'open-pay']);
  });

  it('keeps the providers meeting every pair, else those meeting the most', () => {
    expect(result({ wishes: [{ country: 'CI', method: ORANGE }, { country: 'CI', method: CARD }] })).toEqual({ slugs: ['open-pay'], answered: 2 });
    expect(result({ sort: 'name', wishes: [{ country: 'CI', method: CARD }, { country: 'SN', method: CARD }] })).toEqual({
      slugs: ['card-only', 'open-pay'],
      answered: 1,
    });
    expect(result({ wishes: [{ country: 'SN', method: CARD }] })).toEqual({ slugs: [], answered: 0 });
  });

  it('narrows to providers open to individuals', () => {
    expect(slugs({ wishes: [{ country: 'CI', method: ORANGE }], profile: 'individual' })).toEqual(['open-pay']);
    expect(slugs({ profile: 'individual' })).toEqual(['open-pay']);
  });
});

describe('catalogue address', () => {
  const all = (): boolean => true;

  it('reads every pair, the profile and the rest, and writes them back unchanged', () => {
    const search = '?offer=CI.mobile_money.orange-money&offer=SN&profile=individual&family=wallet&sort=name&q=pay';
    const query = readAddress(search, all);

    expect(query).toEqual({
      family: 'wallet',
      text: 'pay',
      sort: 'name',
      wishes: [{ country: 'CI', method: ORANGE }, { country: 'SN', method: null }],
      profile: 'individual',
    });
    expect(addressSearch(query)).toBe(search);
  });

  it('leaves the default order out of the address and keeps an explicit name order', () => {
    expect(addressSearch({ ...EMPTY_QUERY, sort: 'countries' })).toBe('');
    expect(addressSearch({ ...EMPTY_QUERY, sort: 'name' })).toBe('?sort=name');
    expect(readAddress('?sort=name', all).sort).toBe('name');
    expect(readAddress('', all).sort).toBe('countries');
  });

  it('still reads the older country and method address', () => {
    expect(readAddress('?country=ci&method=card', all).wishes).toEqual([{ country: 'CI', method: CARD }]);
  });

  it('drops malformed pairs and unknown values', () => {
    expect(readAddress('?offer=Ivory&offer=CI.cheque&profile=boss', all)).toEqual(EMPTY_QUERY);
    expect(readAddress('?offer=ci', all).wishes).toEqual([{ country: 'CI', method: null }]);
    expect(addressSearch(EMPTY_QUERY)).toBe('');
  });

  it('drops a family the page does not offer', () => {
    expect(readAddress('?family=wallet', () => false).family).toBeNull();
  });
});

describe('tidyWishes and withCountry', () => {
  it('drops repeats, a fourth country, and "any method" next to a method of the same country', () => {
    const wishes = tidyWishes([
      { country: 'CI', method: null },
      { country: 'CI', method: CARD },
      { country: 'CI', method: CARD },
      { country: 'SN', method: null },
      { country: 'TG', method: null },
      { country: 'BJ', method: null },
    ]);

    expect(wishes.map(wishParam)).toEqual(['CI.card', 'SN', 'TG']);
  });

  it('keeps at most three methods in a country', () => {
    const methods = ['card', 'mobile_money', 'wallet', 'ussd'].map((kind) => ({ country: 'CI', method: parseMethodKey(kind) }));

    expect(tidyWishes(methods)).toHaveLength(3);
  });

  it('replaces the pairs of a country asked for again', () => {
    const wishes = withCountry([{ country: 'CI', method: CARD }, { country: 'SN', method: null }], 'CI', [ORANGE]);

    expect(wishes.map(wishParam)).toEqual(['SN', 'CI.mobile_money.orange-money']);
    expect(withCountry(wishes, 'SN', [CARD]).map(wishParam)).toEqual(['CI.mobile_money.orange-money', 'SN.card']);
  });
});

describe('catalogueChips', () => {
  const query: CatalogueQuery = { ...EMPTY_QUERY, wishes: [{ country: 'CI', method: ORANGE }, { country: 'SN', method: null }], profile: 'individual' };
  const names = (code: string): string => (code === 'CI' ? 'Côte d’Ivoire' : 'Senegal');

  it('shows each pair with its flag, the method name or else the country, then the profile', () => {
    const chips = catalogueChips(query, LABELS, names);

    expect(chips.map(({ label, name }) => ({ label, name }))).toEqual([
      { label: 'Orange Money', name: 'Côte d’Ivoire, Orange Money' },
      { label: 'Senegal', name: 'Senegal' },
      { label: 'Individual', name: 'Individual' },
    ]);
    expect(chips[0]?.flag).toBe('https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags/ci.svg');
  });

  it('names a whole kind from the labels', () => {
    expect(catalogueChips({ ...query, wishes: [{ country: 'CI', method: CARD }] }, LABELS, names)[0]?.label).toBe('Card');
  });

  it('removes one pair, or the profile', () => {
    expect(withoutChip(query, { wish: { country: 'CI', method: ORANGE } })).toEqual({ wishes: [{ country: 'SN', method: null }] });
    expect(withoutChip(query, 'profile')).toEqual({ profile: 'company' });
  });
});
