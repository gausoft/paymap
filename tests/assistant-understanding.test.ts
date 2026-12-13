import { describe, expect, it } from 'vitest';

import { assistantPayload } from '../src/assistant/payload';
import { readMessage } from '../src/assistant/read-message';
import type { Locale } from '../src/i18n/locales';
import { methodKey } from '../src/lib/offer-match';
import { loadSite } from '../src/lib/site-data';
import { EN_HARD_PHRASES, EN_PHRASES, FR_HARD_PHRASES, FR_PHRASES, KNOWN_MISSES, type Phrase } from './fixtures/assistant-phrases';

const site = loadSite(process.cwd());

const SETS: ReadonlyArray<[name: string, locale: Locale, phrases: readonly Phrase[]]> = [
  ['French messages', 'fr', FR_PHRASES],
  ['English messages', 'en', EN_PHRASES],
  ['messy French messages', 'fr', FR_HARD_PHRASES],
  ['messy English messages', 'en', EN_HARD_PHRASES],
];

const sorted = (values: readonly string[]): string[] => [...values].sort();

describe('both languages are held to the same set of messages', () => {
  it('pairs every French message with an English twin', () => {
    expect(EN_PHRASES).toHaveLength(FR_PHRASES.length);
    expect(EN_HARD_PHRASES).toHaveLength(FR_HARD_PHRASES.length);
  });
});

describe.each(SETS)('%s', (_name, locale, phrases) => {
  const { reference } = assistantPayload(site, locale);

  it.each(phrases.map((phrase) => [phrase[0], phrase] as const))('reads "%s"', (text, [, country, methods, amount, wanted]) => {
    const reading = readMessage(text, reference);
    const got = { country: reading.country, methods: sorted(reading.methods.map(methodKey)), amount: reading.amount?.amount ?? null, wanted: sorted(reading.wanted) };
    const expected = { country, methods: sorted(methods), amount, wanted: sorted(wanted) };

    if (KNOWN_MISSES.has(text)) expect(got).not.toEqual(expected);
    else expect(got).toEqual(expected);
  });
});
