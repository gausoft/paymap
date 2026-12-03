import { describe, expect, it } from 'vitest';

import { countryOptions, listedProviders, providerOptions } from '../src/contribute/build-options';
import { receivedAt, shortDay, today } from '../src/contribute/moment';
import { contributeStrings } from '../src/i18n/translate';
import { loadSite } from '../src/lib/site-data';

const site = loadSite(process.cwd());

describe('form options', () => {
  it('offers published providers only, in both languages', () => {
    const slugs = site.published.map(({ slug }) => slug);

    for (const locale of ['en', 'fr'] as const) {
      expect(providerOptions(site, locale).map(({ slug }) => slug)).toEqual(slugs);
      expect(listedProviders(site, locale).every(({ href }) => href.startsWith(`/${locale}/providers/`))).toBe(true);
    }
  });

  it('gives every fee a country, a rate and a flag', () => {
    const fees = providerOptions(site, 'fr').flatMap((provider) => provider.fees);

    expect(fees.length).toBeGreaterThan(0);
    expect(fees.every(({ label, rate, flag }) => label.includes(' · ') && rate !== '' && flag.endsWith('.svg'))).toBe(true);
  });

  it('never offers two fees a visitor could not tell apart', () => {
    for (const provider of providerOptions(site, 'fr')) {
      const texts = provider.fees.map(({ label, detail, rate }) => `${label} ${detail} ${rate}`);

      expect(new Set(texts).size, provider.slug).toBe(texts.length);
    }
  });

  it('lists the countries of the directory in alphabetical order', () => {
    const names = countryOptions(site, 'fr').map(({ name }) => name);

    expect(names).toHaveLength(site.scope.length);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'fr')));
  });
});

describe('dates of a form', () => {
  const moment = new Date(2026, 11, 3, 7, 1);

  it('writes the time as each language does', () => {
    expect(receivedAt(moment, 'fr')).toBe('3 décembre 2026 à 07h01');
    expect(receivedAt(moment, 'en')).toBe('3 December 2026 at 07:01');
  });

  it('takes the day of the visitor', () => {
    expect(today(moment)).toBe('2026-12-03');
    expect(shortDay('2026-12-01')).toBe('01/12/2026');
  });
});

describe('form texts', () => {
  it('names the same four steps in each language', () => {
    for (const locale of ['en', 'fr'] as const) {
      const { report, suggest } = contributeStrings(locale);

      expect(new Set([...report.steps]).size).toBe(4);
      expect(new Set([...suggest.steps]).size).toBe(4);
    }
  });
});
