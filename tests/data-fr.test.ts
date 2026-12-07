import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { DATA_FR, DATA_FR_BY_PROVIDER } from '../src/i18n/data-fr';
import { dataText } from '../src/i18n/translate';
import { displayedTexts } from '../src/lib/data-texts';
import { loadDataset } from '../src/lib/load-dataset';

const root = fileURLToPath(new URL('..', import.meta.url));
const providers = loadDataset(root).dataset.providers.map(({ provider }) => provider);
const verified = providers.filter((provider) => provider.status === 'verified');

describe('French versions of data text', () => {
  it('has, for every text a verified provider shows, a version in its own translation file', () => {
    const missing = verified.flatMap((provider) =>
      displayedTexts(provider)
        .filter((text) => !Object.hasOwn(DATA_FR_BY_PROVIDER[provider.slug] ?? {}, text))
        .map((text) => `${provider.slug}: ${text}`),
    );

    expect(missing).toEqual([]);
  });

  it('keeps no entry that its provider does not show', () => {
    const unused = Object.entries(DATA_FR_BY_PROVIDER).flatMap(([slug, table]) => {
      const shown = new Set(displayedTexts(providers.find((provider) => provider.slug === slug) ?? ({} as never)));

      return Object.keys(table).filter((text) => !shown.has(text)).map((text) => `${slug}: ${text}`);
    });

    expect(unused).toEqual([]);
  });

  it('has a translation file only for a provider of the directory', () => {
    const known = new Set(providers.map((provider) => provider.slug));

    expect(Object.keys(DATA_FR_BY_PROVIDER).filter((slug) => !known.has(slug))).toEqual([]);
  });

  it('gives one English text the same French version in every file', () => {
    const versions = new Map<string, Set<string>>();

    for (const table of Object.values(DATA_FR_BY_PROVIDER)) {
      for (const [english, french] of Object.entries(table)) {
        versions.set(english, (versions.get(english) ?? new Set()).add(french));
      }
    }

    expect([...versions].filter(([, french]) => french.size > 1).map(([english]) => english)).toEqual([]);
  });

  it('merges every file into the table the site reads', () => {
    expect(Object.keys(DATA_FR).length).toBeGreaterThan(0);
  });

  it('shows the French version on French pages and the data as is on English pages', () => {
    expect(dataText('fr', 'Integration')).toBe('Intégration');
    expect(dataText('en', 'Integration')).toBe('Integration');
    expect(dataText('fr', 'A text without a French version')).toBe('A text without a French version');
  });
});
