import { describe, expect, it } from 'vitest';

import { countryPageCodes, countryView } from '../src/lib/country-page';
import { describesCollection } from '../src/lib/offer-match';
import { activeCountries } from '../src/lib/site-countries';
import { currentSite } from '../src/lib/site-data';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

function coveringProvider(slug: string, countries: string[]) {
  return providerSchema.parse(
    provider({
      slug,
      sources: { evidence: SOURCE },
      coverage: countries.map((country) => ({ country, methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XOF'], source: 'evidence' })),
    }),
  );
}

describe('activeCountries', () => {
  it('counts providers per country, most covered first', () => {
    const providers = [coveringProvider('a-pay', ['TG', 'BJ']), coveringProvider('b-pay', ['BJ', 'CI'])];

    expect(activeCountries(providers)).toEqual([
      { code: 'BJ', providers: 2 },
      { code: 'CI', providers: 1 },
      { code: 'TG', providers: 1 },
    ]);
  });

  it('counts a provider once per country', () => {
    expect(activeCountries([coveringProvider('a-pay', ['TG', 'TG'])])).toEqual([{ code: 'TG', providers: 1 }]);
  });

  it('is empty without providers', () => {
    expect(activeCountries([])).toEqual([]);
  });

  it('leaves out a provider that names no payment method in the country', () => {
    const silent = providerSchema.parse(
      provider({
        slug: 'b-pay',
        sources: { evidence: SOURCE },
        coverage: [{ country: 'TG', collection: true, methods: [], currencies: ['XOF'], source: 'evidence' }],
      }),
    );

    expect(activeCountries([coveringProvider('a-pay', ['TG']), silent])).toEqual([{ code: 'TG', providers: 1 }]);
  });
});

describe('published countries', () => {
  const site = currentSite();
  const counts = new Map(activeCountries(site.published).map(({ code, providers }) => [code, providers]));

  it.each(countryPageCodes(site.published))('%s: the lists announce the number of services of its page', (code) => {
    expect(counts.get(code)).toBe(countryView(code, site, 'en').services.length);
  });

  it('keeps every country a verified provider is known to collect in', () => {
    const covered = new Set(site.published.flatMap((record) => record.coverage.filter(describesCollection).map((entry) => entry.country)));

    expect([...counts.keys()].sort()).toEqual([...covered].sort());
  });
});
