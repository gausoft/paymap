import { describe, expect, it } from 'vitest';

import { diffFacts } from '../src/lib/watch-facts-diff';
import { createFactExtractor, MAX_FACTS } from '../src/lib/watch-facts';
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
    expect(extract('Tarif : 2,9 % + 100 XOF par transaction')).toEqual(['100 CFA', '2.9 %']);
  });

  it('reads an English rate without a space before the sign', () => {
    expect(extract('Fees: 1.5% per card payment')).toEqual(['1.5 %']);
  });

  it('reads grouped amounts in the CFA franc, however it is written', () => {
    expect(extract('à partir de 25 000 F CFA')).toEqual(['25000 CFA']);
    expect(extract('jusqu’à 1 500 000 FCFA, ou 5 000 F')).toEqual(['1500000 CFA', '5000 CFA']);
    expect(extract('Frais : 2 500 CFA')).toEqual(['2500 CFA']);
  });

  it('writes XOF, XAF and every CFA wording the same way, on purpose', () => {
    const wordings = ['100 XOF', '100 XAF', '100 FCFA', '100 F CFA', '100 F.CFA', '100 fcfa', '100 francs CFA', '100 francs cfa', '100 CFA francs', '100 cfa'];

    for (const wording of wordings) expect(extract(`Frais : ${wording}`), wording).toEqual(['100 CFA']);
  });

  it('reads a rate with a decimal part, never a thousands separator', () => {
    expect(extract('Taux 1.250 % puis 0,5% et 2,90 %')).toEqual(['0.5 %', '1.25 %', '2.9 %']);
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

  it('drops only the leaked code of a line, not the sentence around it', () => {
    expect(extract('Fees are 3 % per payment .mint { flex: 1 1 0% } and 100 XOF to start')).toEqual(['100 CFA', '3 %']);
    expect(extract('Fees 3 % } stray { and 2,5 %')).toEqual(['2.5 %', '3 %']);
    expect(extract('Togo {"a": "Niger"} and Nigeria')).toEqual(['country: Nigeria', 'country: Togo']);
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

describe('name matching', () => {
  it('matches a name as written or in capitals, never in lower case', () => {
    expect(extract('Pay with Orange Money or ORANGE MONEY')).toEqual(['method: Orange Money']);
    expect(extract('orange money, a wave of free money, visa required')).toEqual([]);
    expect(extract('Mixx by Yas')).toEqual(['method: Mixx by Yas']);
  });
});

describe('fact cap', () => {
  it('lists every fact it finds; the caller refuses a page over the cap', () => {
    const many = Array.from({ length: 600 }, (_, i) => `${i + 1} %`).join('\n');

    expect(extract(many)).toHaveLength(600);
    expect(MAX_FACTS).toBe(500);
  });
});

describe('diffFacts', () => {
  it('lists what was added and removed', () => {
    expect(diffFacts(['3.5 %', 'country: Togo'], ['2.9 %', 'country: Togo'])).toEqual({ added: ['2.9 %'], removed: ['3.5 %'] });
  });
});

describe('adversarial input', () => {
  const limit = 1000;

  it('finishes fast on a long run of thousands groups ending in a stray letter', () => {
    const input = `1${' 000'.repeat(100_000)} x`;
    const start = performance.now();

    extract(input);

    expect(performance.now() - start).toBeLessThan(limit);
  });

  it('finishes fast on the same run ending without a unit', () => {
    const input = `1${' 000'.repeat(100_000)}`;
    const start = performance.now();

    extract(input);

    expect(performance.now() - start).toBeLessThan(limit);
  });

  it('finishes fast on other hostile shapes', () => {
    const inputs = ['1 '.repeat(100_000), `${'9'.repeat(200_000)} XOF`, `${'1,000'.repeat(40_000)}%`, '{'.repeat(100_000), `{${'a'.repeat(200_000)}`, `${'\\"x '.repeat(50_000)}`];
    const start = performance.now();

    for (const input of inputs) extract(input);

    expect(performance.now() - start).toBeLessThan(limit);
  });
});
