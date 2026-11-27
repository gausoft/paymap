import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { DATA_FR } from '../src/i18n/data-fr';
import { dataText } from '../src/i18n/translate';
import { displayedTexts } from '../src/lib/data-texts';
import { loadDataset } from '../src/lib/load-dataset';

const root = fileURLToPath(new URL('..', import.meta.url));
const providers = loadDataset(root).dataset.providers.map(({ provider }) => provider);

describe('French versions of data text', () => {
  it('has one for every text a verified provider shows', () => {
    const missing = providers
      .filter((provider) => provider.status === 'verified')
      .flatMap((provider) => displayedTexts(provider).filter((text) => !Object.hasOwn(DATA_FR, text)).map((text) => `${provider.slug}: ${text}`));

    expect(missing).toEqual([]);
  });

  it('keeps no entry that no provider uses', () => {
    const used = new Set(providers.flatMap(displayedTexts));

    expect(Object.keys(DATA_FR).filter((text) => !used.has(text))).toEqual([]);
  });

  it('shows the French version on French pages and the data as is on English pages', () => {
    expect(dataText('fr', 'Integration')).toBe('Intégration');
    expect(dataText('en', 'Integration')).toBe('Integration');
    expect(dataText('fr', 'A text without a French version')).toBe('A text without a French version');
  });
});
