import { describe, expect, it } from 'vitest';

import { privacyStrings, ui } from '../src/i18n/translate';

describe('privacy page texts', () => {
  it('say the same things in both languages', () => {
    expect(privacyStrings('fr').measured).toHaveLength(privacyStrings('en').measured.length);
  });

  it('keep every promise the counter honours, in both languages', () => {
    const promises: Record<'en' | 'fr', RegExp[]> = {
      en: [/No cookie/, /Do Not Track/, /site name/, /server we run ourselves/],
      fr: [/Aucun cookie/, /Ne pas suivre/, /nom du site/, /serveur que nous gérons/],
    };

    for (const locale of ['en', 'fr'] as const) {
      const text = privacyStrings(locale).measured.join(' ');

      promises[locale].forEach((promise) => expect(text).toMatch(promise));
      expect(privacyStrings(locale).intro).toMatch(/cookie/);
      expect(ui(locale).footer.privacy.length).toBeGreaterThan(0);
    }
  });
});
