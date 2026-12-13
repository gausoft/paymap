import { describe, expect, it } from 'vitest';

import { withDigits } from '../src/assistant/number-words';

describe('numbers written in words', () => {
  it.each([
    ['dix mille francs', '10000 francs'],
    ['deux mille cinq cents F', '2500 F'],
    ['quatre-vingt-dix mille', '90000'],
    ['soixante-dix mille FCFA', '70000 FCFA'],
    ['vingt et un mille', '21000'],
    ['cent mille francs', '100000 francs'],
    ['ten thousand francs', '10000 francs'],
    ['a thousand CFA', '1000 CFA'],
    ['two hundred and fifty thousand F', '250000 F'],
    ['fifty thousand per sale', '50000 per sale'],
  ])('reads "%s" as "%s"', (text, expected) => {
    expect(withDigits(text)).toBe(expected);
  });

  it('leaves an article alone', () => {
    expect(withDigits('je vends un pass à Abidjan')).toBe('je vends un pass à Abidjan');
    expect(withDigits('one shop, a sandbox')).toBe('one shop, a sandbox');
  });

  it('leaves "10 mille" to the amount reader', () => {
    expect(withDigits('10 mille balles')).toBe('10 mille balles');
  });
});
