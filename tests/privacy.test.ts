import { describe, expect, it } from 'vitest';

import { privacyStrings, ui } from '../src/i18n/translate';

describe('privacy page texts', () => {
  it('say the same things in both languages', () => {
    expect(privacyStrings('fr').measured).toHaveLength(privacyStrings('en').measured.length);
  });

  it('keep the promise in one sentence, and the footer link named', () => {
    for (const locale of ['en', 'fr'] as const) {
      expect(privacyStrings(locale).intro).toMatch(/cookie/);
      expect(ui(locale).footer.privacy.length).toBeGreaterThan(0);
    }
  });
});
