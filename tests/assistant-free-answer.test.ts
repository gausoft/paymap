import { describe, expect, it } from 'vitest';

import type { ModelReading } from '../src/assistant/model-types';
import { assistantPayload } from '../src/assistant/payload';
import type { Criteria } from '../src/assistant/types';
import type { RenderContext } from '../src/assistant/ui/chat-types';
import { freeAnswer } from '../src/assistant/ui/free-answer';
import { assistantStrings } from '../src/i18n/assistant';
import { loadSite } from '../src/lib/site-data';

const context: RenderContext = { t: assistantStrings('fr'), payload: assistantPayload(loadSite(process.cwd()), 'fr'), locale: 'fr' };
const NOTHING: Criteria = { country: null, methods: [], amount: null, wanted: [] };

const said = (reading: Partial<ModelReading>, named: Partial<Criteria> = {}): string | null => {
  const message = { ...NOTHING, ...named };

  return freeAnswer(context, { reading: { intent: 'find', country: null, methods: [], wanted: [], services: [], terms: [], aspect: null, ...reading }, said: message, known: message })?.html ?? null;
};

/** The sentences of an answer, without markup. */
const text = (html: string | null): string => (html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

describe('questions that are not a search', () => {
  it('leaves a search to the questions of the assistant', () => {
    expect(said({ intent: 'find' })).toBeNull();
    expect(said({ intent: 'price' }, { country: 'TG' })).toBeNull();
    expect(said({ intent: 'price', services: ['Wave'] }, { country: 'SN', methods: [{ kind: 'wallet', brand: 'wave' }] })).toBeNull();
  });

  it('refuses what is off topic and admits what the sheets do not say', () => {
    expect(said({ intent: 'off_topic' })).toContain('seulement aux questions sur les paiements');
    expect(said({ intent: 'unknown', services: ['Paystack'] })).toContain('ne répondent pas à cette question');
    expect(said({ intent: 'ability', services: ['Bitpay'] })).toContain('pas de fiche vérifiée pour Bitpay');
  });

  it('greets back, unless the greeting came with a request', () => {
    expect(said({ intent: 'greet' })).toContain('Bonjour !');
    expect(said({ intent: 'greet' }, { country: 'TG' })).toBeNull();
  });

  it('defines a word with the glossary', () => {
    expect(said({ intent: 'define', terms: ['aggregator'] })).toContain('<b>');
    expect(said({ intent: 'define', terms: [] })).toContain('ne répondent pas');
  });

  it('answers on a named service from its sheet, with a link to it', () => {
    const where = said({ intent: 'ability', services: ['Wave'], aspect: 'countries' }, { country: 'ML' });

    expect(text(where)).toContain('Wave encaisse au Mali : Wave.');
    expect(where).toContain('/fr/providers/wave');
  });

  it('quotes a fee from the published rules only', () => {
    const fees = said({ intent: 'price', services: ['FedaPay'] }, { country: 'BJ' });
    const rules = context.payload.display.providers.find((provider) => provider.slug === 'fedapay')?.fees ?? [];

    expect(rules.length).toBeGreaterThan(0);
    expect(fees).toContain('au Bénin');
    expect(fees).toContain('class="card fees lift"');
  });

  it('asks for the country when a list or a price needs one', () => {
    expect(said({ intent: 'list' })).toContain('Dans quel pays');
    expect(said({ intent: 'list' }, { country: 'TG' })).toContain('au Togo');
  });
});

describe('what the sheets do not say is not said', () => {
  const wave = [{ kind: 'wallet' as const, brand: 'wave' }];
  const card = [{ kind: 'card' as const, brand: 'verve' }];

  it('checks the way to pay that was asked about', () => {
    const answer = text(said({ intent: 'ability', services: ['FedaPay'], aspect: 'methods' }, { country: 'BJ', methods: card }));

    expect(answer).toContain('La fiche FedaPay n’indique pas d’encaissement par Verve au Bénin.');
  });

  it('does not price a way to pay the sheet does not list', () => {
    const answer = text(said({ intent: 'price', services: ['FedaPay'] }, { country: 'BJ', methods: card }));

    expect(answer).toContain('n’indique pas d’encaissement par Verve au Bénin.');
    expect(answer).not.toContain('Tarif non publié');
  });

  it('quotes payout delays as the sheet words them', () => {
    const answer = text(said({ intent: 'ability', services: ['FedaPay'], aspect: 'settlement' }));

    expect(answer).toContain('72 heures');
    expect(answer).not.toContain('selon ses pages');
  });

  it('finds a service by the start of its name, and says which one is missing', () => {
    const answer = text(said({ intent: 'ability', services: ['M-Pesa', 'Bitpay'], aspect: 'countries' }));

    expect(answer).toContain('M-Pesa Daraja encaisse dans ces pays');
    expect(answer).toContain('Je n’ai pas de fiche vérifiée pour Bitpay.');
    expect(said({ intent: 'ability', services: ['FedaPay'], aspect: 'other' }, { methods: wave })).not.toContain('mot de passe');
  });

  it('does not read a refund request as a yes', () => {
    expect(text(said({ intent: 'ability', services: ['Wave'], aspect: 'other' }))).toContain('Nos fiches ne répondent pas');
  });

  it('leaves a list filtered by a way to pay to the search', () => {
    expect(said({ intent: 'list' }, { country: 'SN', methods: wave })).toBeNull();
  });
});
