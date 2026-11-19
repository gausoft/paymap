import { describe, expect, it } from 'vitest';

import { countryName } from '../src/i18n/country-names';

describe('countryName', () => {
  it('names the country in the page language', () => {
    expect(countryName('fr', 'BJ')).toBe('Bénin');
    expect(countryName('en', 'BJ')).toBe('Benin');
    expect(countryName('fr', 'CM')).toBe('Cameroun');
    expect(countryName('en', 'CM')).toBe('Cameroon');
  });

  it('gives back a code it does not know', () => {
    expect(countryName('en', 'XX')).toBe('XX');
  });
});
