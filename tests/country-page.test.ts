import { describe, expect, it } from 'vitest';

import { countryPageStrings } from '../src/i18n/translate';
import { AMOUNTS, countryHref, countryPageCodes, countryPath, countryView } from '../src/lib/country-page';
import { countryQuestions } from '../src/lib/country-questions';
import { loadSite } from '../src/lib/site-data';

const site = loadSite(process.cwd());
const codes = countryPageCodes(site.published);

describe('country pages', () => {
  it('gives each country one address, the same in every language', () => {
    expect(countryPath('CI')).toBe('/countries/cote-d-ivoire');
    expect(new Set(codes.map(countryPath)).size).toBe(codes.length);
    expect(countryHref('fr', 'CI', site.published)).toBe('/fr/countries/cote-d-ivoire');
    expect(countryHref('en', 'ZZ', site.published)).toBe('/en/providers?offer=ZZ');
  });

  it('builds every country in every language, each with services and methods', () => {
    for (const locale of ['en', 'fr'] as const) {
      for (const code of codes) {
        const view = countryView(code, site, locale);

        expect(view.services.length, code).toBeGreaterThan(0);
        expect(view.methods.length, code).toBeGreaterThan(0);
      }
    }
  });

  it('lists priced services first and counts only those naming the method', () => {
    for (const method of countryView('CI', site, 'fr').methods) {
      const priced = method.rows.map((row) => row.quote !== null);

      expect(priced).toEqual([...priced].sort((a, b) => Number(b) - Number(a)));
      expect(method.named).toEqual(expect.arrayContaining(method.rows.filter((row) => !row.unnamed).map((row) => row.service)));
      expect(method.named.length).toBe(method.rows.filter((row) => !row.unnamed).length);
    }
  });

  it('offers cards in a country covered by card networks only', () => {
    expect(countryView('EG', site, 'en').methods.map((method) => method.key)).toContain('card');
  });

  it('cites in its answers only services that name the method', () => {
    const view = countryView('CI', site, 'fr');
    const method = view.methods[0]!;
    const [first] = countryQuestions(view, countryPageStrings('fr'), 'en Côte d’Ivoire');

    for (const row of method.rows.filter((candidate) => candidate.unnamed)) expect(first!.answer).not.toContain(row.service.name);
  });

  it('answers about individuals only where the source speaks', () => {
    const individuals = (code: string, slug: string) => countryView(code, site, 'en').services.find((service) => service.slug === slug)?.individuals;

    expect(individuals('NG', 'paystack')).toBe(true);
    expect(individuals('CI', 'paystack')).toBeUndefined();
    expect(individuals('TG', 'mixx-by-yas')).toBeUndefined();
  });

  it('has an amount to quote for the currency of every country', () => {
    for (const currency of site.lookups.currencies.values()) expect(AMOUNTS[currency], currency).toBeGreaterThan(0);
  });

  it('writes the French preposition of each country', () => {
    const t = countryPageStrings('fr');

    expect([t.inCountry('CI', 'Côte d’Ivoire'), t.inCountry('SN', 'Sénégal'), t.inCountry('MG', 'Madagascar')]).toEqual(['en Côte d’Ivoire', 'au Sénégal', 'à Madagascar']);
  });
});
