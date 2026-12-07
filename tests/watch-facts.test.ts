import { describe, expect, it } from 'vitest';

import { diffFacts } from '../src/lib/watch-facts-diff';
import { createFactExtractor } from '../src/lib/watch-facts';
import { buildVocabulary } from '../src/lib/watch-vocabulary';

const vocabulary = buildVocabulary({
  currencies: [{ code: 'XOF', name: 'CFA franc' }, { code: 'GHS', name: 'Cedi' }],
  countries: [
    { code: 'TG', name_en: 'Togo', name_fr: 'Togo', region: 'west', currency: 'XOF' },
    { code: 'CI', name_en: "Cote d'Ivoire", name_fr: "Côte d'Ivoire", region: 'west', currency: 'XOF' },
    { code: 'GN', name_en: 'Guinea', name_fr: 'Guinée', region: 'west', currency: 'GNF' },
    { code: 'GQ', name_en: 'Equatorial Guinea', name_fr: 'Guinée équatoriale', region: 'central', currency: 'XAF' },
    { code: 'NE', name_en: 'Niger', name_fr: 'Niger', region: 'west', currency: 'XOF' },
    { code: 'NG', name_en: 'Nigeria', name_fr: 'Nigéria', region: 'west', currency: 'NGN' },
  ],
  brands: [
    { id: 'mtn-momo', name: 'MTN MoMo', short_name: 'MTN', kind: 'mobile_money', countries: ['TG'] },
    { id: 'mixx', name: 'Mixx by Yas', short_name: 'Mixx', kind: 'mobile_money', countries: ['TG'], former_names: ['T-Money'] },
    { id: 'om', name: 'Orange Money', short_name: 'OM', kind: 'mobile_money', countries: ['CI'] },
  ],
} as unknown as Parameters<typeof buildVocabulary>[0]);
const extract = createFactExtractor(vocabulary);

describe('createFactExtractor', () => {
  it('reads a French price line', () => {
    expect(extract('Tarif : 2,9 % + 100 XOF par transaction')).toEqual(['100 XOF', '2.9 %']);
  });

  it('reads an English rate without a space before the sign', () => {
    expect(extract('Fees: 1.5% per card payment')).toEqual(['1.5 %']);
  });

  it('reads grouped amounts in the CFA franc, however it is written', () => {
    expect(extract('à partir de 25 000 F CFA')).toEqual(['25000 FCFA']);
    expect(extract('jusqu’à 1 500 000 FCFA, ou 5 000 F')).toEqual(['1500000 FCFA', '5000 FCFA']);
    expect(extract('Frais : 2 500 CFA')).toEqual(['2500 FCFA']);
  });

  it('reads currency codes and symbols on either side of the number', () => {
    expect(extract('USD 5 or 3 GHS or €2,50 or $10')).toEqual(['10 USD', '2.5 EUR', '3 GHS', '5 USD']);
  });

  it('ignores script and style text that leaked into a page', () => {
    expect(extract('.mint-list { flex: 1 1 0% }')).toEqual([]);
    expect(extract('{\\"depth\\":3, \\"fee\\": \\"3 F\\"}')).toEqual([]);
  });

  it('ignores digits that are not money', () => {
    expect(extract('Call 70 12 34 56 in 2026, version 3.2 of the API')).toEqual([]);
  });

  it('names the countries and methods of the data, in French or English', () => {
    expect(extract("Disponible au Togo et en Côte d'Ivoire via MTN MoMo, Orange Money et T-Money")).toEqual([
      "country: Cote d'Ivoire",
      'country: Togo',
      'method: MTN MoMo',
      'method: Mixx by Yas',
      'method: Orange Money',
    ]);
  });

  it('does not read a country inside a longer name, nor a short name too vague to count', () => {
    expect(extract('Guinée équatoriale, Nigeria, OM and Niger')).toEqual(['country: Equatorial Guinea', 'country: Niger', 'country: Nigeria']);
  });

  it('is stable: same page, same sorted list, no repeats', () => {
    expect(extract('3 % puis 3 % encore, Togo, Togo')).toEqual(['3 %', 'country: Togo']);
  });
});

describe('diffFacts', () => {
  it('lists what was added and removed', () => {
    expect(diffFacts(['3.5 %', 'country: Togo'], ['2.9 %', 'country: Togo'])).toEqual({ added: ['2.9 %'], removed: ['3.5 %'] });
  });
});

describe('adversarial input', () => {
  it('finishes fast on 200 KB of digits and separators', () => {
    const inputs = [
      '1 '.repeat(100_000),
      `${'1.000'.repeat(40_000)}x`,
      `${'9'.repeat(200_000)} XOF`,
      `${'1 000 '.repeat(33_000)}%`,
      `${'XOF '.repeat(50_000)}`,
    ];
    const start = performance.now();

    for (const input of inputs) extract(input);

    expect(performance.now() - start).toBeLessThan(1000);
  });
});
