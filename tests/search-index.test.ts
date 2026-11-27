import { describe, expect, it } from 'vitest';

import type { Locale } from '../src/i18n/locales';
import { badgeTone } from '../src/lib/catalogue';
import { searchIndex } from '../src/lib/search-index';
import { normalise, searchEntries } from '../src/lib/search-match';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const BRANDS = new Map([['orange-money', 'Orange Money']]);

function entriesFor(locale: Locale) {
  const providers = [
    providerSchema.parse(
      provider({
        slug: 'alpha-pay',
        name: 'Alpha Pay',
        sources: { evidence: SOURCE },
        coverage: [{ country: 'CI', methods: [{ kind: 'mobile_money', brand: 'orange-money' }], currencies: ['XOF'], source: 'evidence' }],
      }),
    ),
    providerSchema.parse(
      provider({
        slug: 'pay-zen',
        name: 'Pay Zen',
        sources: { evidence: SOURCE },
        coverage: [{ country: 'KE', methods: [{ kind: 'card' }], currencies: ['KES'], source: 'evidence' }],
      }),
    ),
  ];

  return searchIndex({ providers, locale, brands: BRANDS, marks: new Map([['alpha-pay', '/marks/alpha-pay.png']]), meta: (entry) => `${entry.coverage.length} country` });
}

describe('searchIndex', () => {
  it('links each provider to its page with its context', () => {
    expect(entriesFor('en')[0]).toMatchObject({ name: 'Alpha Pay', initial: 'A', href: '/en/providers/alpha-pay', meta: '1 country' });
  });

  it('gives a provider its logo, and one without a logo its letter in the catalogue colour', () => {
    const [alpha, zen] = entriesFor('en');

    expect(alpha?.mark).toBe('/marks/alpha-pay.png');
    expect(zen).toMatchObject({ mark: null, tone: badgeTone('Pay Zen') });
  });
});

describe('searchEntries', () => {
  it.each([
    ['en', 'alpha', ['Alpha Pay']],
    ['en', 'orange money', ['Alpha Pay']],
    ['fr', 'cote d ivoire', ['Alpha Pay']],
    ['fr', 'Côte d’Ivoire', ['Alpha Pay']],
    ['en', 'kenya', ['Pay Zen']],
    ['en', 'pay', ['Pay Zen', 'Alpha Pay']],
    ['en', 'en', []],
    ['en', 'nothing here', []],
    ['en', '   ', []],
  ] as const)('in %s finds %s', (locale, query, names) => {
    expect(searchEntries(entriesFor(locale), query).map((entry) => entry.name)).toEqual(names);
  });
});

it('normalises accents, apostrophes and case', () => {
  expect(normalise('Côte d’Ivoire')).toBe('cote d ivoire');
});
