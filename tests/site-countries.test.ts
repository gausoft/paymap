import { describe, expect, it } from 'vitest';

import { activeCountries } from '../src/lib/site-countries';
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
});
