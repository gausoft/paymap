import { describe, expect, it } from 'vitest';

import { assistantPayload } from '../src/assistant/payload';
import type { Criteria } from '../src/assistant/types';
import type { RenderContext } from '../src/assistant/ui/chat-types';
import { thinkingLines } from '../src/assistant/ui/thinking-lines';
import { assistantStrings } from '../src/i18n/assistant';
import { loadSite } from '../src/lib/site-data';

const site = loadSite(process.cwd());
const fr: RenderContext = { t: assistantStrings('fr'), payload: assistantPayload(site, 'fr'), locale: 'fr' };
const en: RenderContext = { t: assistantStrings('en'), payload: assistantPayload(site, 'en'), locale: 'en' };

const NOTHING: Criteria = { country: null, methods: [], amount: null, wanted: [] };
const ABIDJAN: Criteria = { country: 'CI', methods: [], amount: { amount: 10_000, currency: 'XOF' }, wanted: [] };

describe('what the assistant says it is doing', () => {
  it('only reads a message that names no country', () => {
    expect(thinkingLines(fr, NOTHING, 'message')).toEqual(['Je lis votre message…']);
  });

  it('names the country and how many sheets it goes through', () => {
    const [, search] = thinkingLines(fr, ABIDJAN, 'message');

    expect(search).toMatch(/^Côte d’Ivoire : je parcours les \d+ fiches vérifiées…$/u);
  });

  it('says nothing while it takes a plain answer', () => {
    expect(thinkingLines(fr, ABIDJAN, 'reply')).toEqual([]);
  });

  it('works out the fees on the amount before answering, in both languages', () => {
    expect(thinkingLines(fr, ABIDJAN, 'answer').slice(1)).toEqual(['Je calcule les frais sur 10\u00a0000\u00a0XOF…', 'Je compare les conditions de chaque service…']);
    expect(thinkingLines(en, ABIDJAN, 'answer').slice(1)).toEqual(['Working out the fees on 10,000\u00a0XOF…', 'Comparing the conditions of each service…']);
  });
});
