import { describe, expect, it } from 'vitest';

import { localeOf, localePath, switchLocale, ui } from '../src/i18n/translate';

describe('localeOf', () => {
  it.each([
    ['/', 'en'],
    ['/en/providers/fedapay', 'en'],
    ['/fr', 'fr'],
    ['/fr/providers/fedapay', 'fr'],
    ['/french-page', 'en'],
  ])('reads %s as %s', (pathname, locale) => {
    expect(localeOf(pathname)).toBe(locale);
  });
});

describe('localePath', () => {
  it('prefixes English paths too', () => {
    expect(localePath('en', '/')).toBe('/en');
    expect(localePath('en', '/compare')).toBe('/en/compare');
  });

  it('prefixes French paths', () => {
    expect(localePath('fr', '/')).toBe('/fr');
    expect(localePath('fr', '/compare')).toBe('/fr/compare');
  });

  it('leaves absolute URLs untouched', () => {
    expect(localePath('fr', 'https://github.com')).toBe('https://github.com');
  });
});

describe('switchLocale', () => {
  it.each([
    ['/', 'fr', '/fr'],
    ['/en', 'fr', '/fr'],
    ['/fr', 'en', '/en'],
    ['/en/providers/fedapay', 'fr', '/fr/providers/fedapay'],
    ['/fr/providers/fedapay', 'en', '/en/providers/fedapay'],
    ['/fr/compare', 'fr', '/fr/compare'],
    ['/fr/', 'en', '/en'],
  ] as const)('sends %s to %s as %s', (pathname, target, expected) => {
    expect(switchLocale(pathname, target)).toBe(expected);
  });
});

it('serves each locale its own strings', () => {
  expect(ui('en').header.compare).toBe('Compare');
  expect(ui('fr').header.compare).toBe('Comparer');
});
