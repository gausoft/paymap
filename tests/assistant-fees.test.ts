import { describe, expect, it } from 'vitest';

import { assistantPayload } from '../src/assistant/payload';
import { readMessage } from '../src/assistant/read-message';
import type { Criteria, Placement } from '../src/assistant/types';
import type { RenderContext } from '../src/assistant/ui/chat-types';
import { feeCellHtml, feesHtml } from '../src/assistant/ui/render-fees';
import { assistantStrings } from '../src/i18n/assistant';
import type { Quote } from '../src/lib/fee-quote-types';
import type { MethodChoice } from '../src/lib/offer-types';
import { loadSite } from '../src/lib/site-data';

const context: RenderContext = { t: assistantStrings('fr'), payload: assistantPayload(loadSite(process.cwd()), 'fr'), locale: 'fr' };

const method = (name: string): MethodChoice => {
  const found = readMessage(name, context.payload.reference).methods[0];

  if (found === undefined) throw new Error(`No payment method read in "${name}"`);

  return found;
};

const ORANGE = method('Orange Money');
const WAVE = method('Wave');
const DJAMO = method('Djamo');

const CRITERIA: Criteria = { country: 'CI', methods: [ORANGE, WAVE, DJAMO], amount: { amount: 10_000, currency: 'XOF' }, wanted: [] };

const quote = (fee: number): Quote => ({ fee, vatIncluded: true, observed: '2026-12-01' });

function placement(slug: string, fees: ReadonlyArray<number | null>): Placement {
  return {
    service: { slug, name: slug.toUpperCase(), offers: [], fees: [], answers: {} },
    met: 2,
    total: 2,
    answers: [],
    missing: [],
    quotes: CRITERIA.methods.map((method, index) => {
      const fee = fees[index];

      return { method, quote: fee === null || fee === undefined ? null : quote(fee) };
    }),
  };
}

const text = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('fees by payment method', () => {
  it('gives one line per method when a service charges them differently', () => {
    const cell = text(feeCellHtml(context, placement('alpha', [390, 390, 350]), 'XOF'));

    expect(cell).toBe('Orange Money 390 XOF · TTC Wave 390 XOF · TTC Djamo 350 XOF · TTC');
  });

  it('gives one figure when every method costs the same', () => {
    const cell = text(feeCellHtml(context, placement('beta', [150, 150, 150]), 'XOF'));

    expect(cell).toBe('150 XOF TTC');
  });

  it('says a method has no public rate instead of hiding it', () => {
    const cell = text(feeCellHtml(context, placement('gamma', [200, null, 200]), 'XOF'));

    expect(cell).toContain('Wave Tarifs non publics');
  });

  it('shares a card between methods priced alike, and keeps the others apart', () => {
    const html = feesHtml(context, CRITERIA, [placement('alpha', [390, 390, 350]), placement('beta', [150, 150, 150])]);
    const cards = html.split('class="card fees').slice(1).map(text);

    expect(cards).toHaveLength(2);
    expect(cards[0]).toContain('Orange Money et Wave');
    expect(cards[0]).toContain('ALPHA 390 XOF');
    expect(cards[1]).toContain('Djamo');
    expect(cards[1]).toContain('ALPHA 350 XOF');
  });
});

describe('a fee card for one payment method', () => {
  it('leaves out a service that does not take the method, even with a generic rate', () => {
    const lacking: Placement = { ...placement('delta', [100, 100, 100]), missing: [WAVE] };
    const html = feesHtml(context, CRITERIA, [lacking, placement('alpha', [390, 390, 350])]);
    const wave = html.split('class="card fees').slice(1).map(text).find((card) => card.includes('Wave'));

    expect(wave).toBeDefined();
    expect(wave).not.toContain('DELTA');
  });
});
