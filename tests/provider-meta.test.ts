import { describe, expect, it } from 'vitest';

import { dataText } from '../src/i18n/data-text';
import { providerStrings } from '../src/i18n/translate';
import { DESCRIPTION_MAX, providerDescription } from '../src/lib/provider-description';
import { loadSite } from '../src/lib/site-data';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';

const site = loadSite(process.cwd());

describe('provider sheet title', () => {
  it('names the provider and what the sheet answers, in English', () => {
    expect(providerStrings('en').title('Acme Pay')).toBe('Acme Pay: fees, countries covered and account opening · Paymap');
  });

  it('uses French typography, in French', () => {
    expect(providerStrings('fr').title('Acme Pay')).toBe('Acme Pay : frais, pays couverts et ouverture de compte · Paymap');
  });
});

describe('providerDescription', () => {
  it('keeps every published sheet under 160 characters, in both languages', () => {
    for (const locale of ['en', 'fr'] as const) {
      for (const record of site.published) {
        expect(providerDescription(locale, record).length).toBeLessThanOrEqual(160);
      }
    }
  });

  it('cuts on a word boundary and marks the cut', () => {
    for (const locale of ['en', 'fr'] as const) {
      for (const record of site.published) {
        const full = dataText(locale, record.summary ?? '');
        const description = providerDescription(locale, record);

        if (full.length <= DESCRIPTION_MAX) {
          expect(description).toBe(full);
          continue;
        }

        const kept = description.slice(0, -1);

        expect(description.endsWith('…')).toBe(true);
        expect(full.startsWith(kept)).toBe(true);
        expect(full.charAt(kept.length)).toMatch(/[ ,.;:]/);
      }
    }
  });

  it('is written in the language of the page', () => {
    const [record] = site.published;
    const english = providerDescription('en', record!);
    const french = providerDescription('fr', record!);

    expect(english).not.toBe(french);
  });

  it('falls back to the generic sentence when there is no summary', () => {
    const bare = providerSchema.parse(provider());

    expect(providerDescription('en', bare)).toBe('Acme Pay: sourced facts on Paymap.');
    expect(providerDescription('fr', bare)).toBe('Acme Pay : informations sourcées sur Paymap.');
  });
});
