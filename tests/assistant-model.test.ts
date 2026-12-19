import { describe, expect, it } from 'vitest';

import { decode } from '../service/assistant/decode';
import { openSession, sessionId } from '../service/assistant/session';
import { assistantPayload } from '../src/assistant/payload';
import { readMessage } from '../src/assistant/read-message';
import { smallTalk } from '../src/assistant/small-talk';
import type { ModelReading } from '../src/assistant/model-types';
import { bareAmount, completed, needsModel } from '../src/assistant/understood';
import { previews } from '../src/assistant/ui/gate';
import { inCountry } from '../src/assistant/ui/in-country';
import type { KeyValueStorage } from '../src/assistant/ui/history-types';
import { loadSite } from '../src/lib/site-data';

const { reference } = assistantPayload(loadSite(process.cwd()), 'fr');
const reading = (said: Partial<ModelReading>): ModelReading => ({ intent: 'find', country: null, methods: [], wanted: [], services: [], terms: [], aspect: null, ...said });

const answer = (content: string): unknown => ({ choices: [{ message: { content } }] });

describe('when the model is asked', () => {
  it('reads sentences, not short answers nor walls of text', () => {
    const asks = (message: string): boolean => needsModel(message, readMessage(message, reference));

    expect(asks('c’est quoi KYC')).toBe(true);
    expect(asks('agrégateur ?')).toBe(true);
    expect(asks('Togo')).toBe(false);
    expect(asks('10 000 F')).toBe(false);
    expect(asks('25k')).toBe(false);
    expect(asks('3DS ?')).toBe(true);
    expect(needsModel('peu importe', readMessage('peu importe', reference), true)).toBe(false);
    expect(asks('a '.repeat(300))).toBe(false);
  });
});

describe('what the model adds', () => {
  it('fills what the words did not say, and never replaces them', () => {
    const words = readMessage('paiement Orange Money chez les Éléphants', reference);
    const all = completed(words, reading({ country: 'CI', methods: ['wave'] }), reference);

    expect(all.country).toBe('CI');
    expect(all.methods.map((method) => method.brand)).toEqual(['orange-money']);
  });

  it('keeps only the countries, methods and conditions the site knows', () => {
    const output = answer('{"intent":"find","services":[],"terms":["nothing"],"aspect":"price","country":"XX","methods":["wave","bitcoin","card"],"wanted":["sandbox","cheap"]}');

    expect(decode(output)).toEqual(reading({ methods: ['wave', 'card'], wanted: ['sandbox'] }));
  });

  it('does not let the model add the no-company condition to a message about its customers', () => {
    const text = 'je vends mes formations aux étudiants depuis Dakar';
    const words = readMessage(text, reference);
    const filtered = completed(words, reading({ wanted: ['individuals'] }), reference, text);
    const kept = completed(words, reading({ wanted: ['individuals'] }), reference, 'je débute depuis Dakar et rien n’est déclaré');

    expect(words.wanted).toEqual([]);
    expect(filtered.wanted).not.toContain('individuals');
    expect(kept.wanted).toContain('individuals');
  });

  it('drops an answer that is not shaped as asked', () => {
    expect(decode(answer('the cheapest is Wave at 1 %'))).toBeNull();
  });
});

describe('an anonymous session', () => {
  const now = new Date('2026-12-13T12:00:00Z');

  it('is accepted until it ends, and only with the key that wrote it', async () => {
    const token = await openSession('key', now);

    expect(await sessionId(token, 'key', now)).not.toBeNull();
    expect(await sessionId(token, 'other', now)).toBeNull();
    expect(await sessionId(token, 'key', new Date('2026-12-14T12:00:00Z'))).toBeNull();
    expect(await sessionId(`x${token}`, 'key', now)).toBeNull();
  });
});

describe('the preview of a closed assistant', () => {
  it('opens with the link, stays, and closes with the link', () => {
    const kept = new Map<string, string>();
    const storage: KeyValueStorage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => void kept.set(key, value) };

    expect(previews('', storage)).toBe(false);
    expect(previews('?assistant=on', storage)).toBe(true);
    expect(previews('', storage)).toBe(true);
    expect(previews('?assistant=off', storage)).toBe(false);
    expect(previews('', storage)).toBe(false);
  });
});

describe('a country after its preposition', () => {
  it('follows French usage', () => {
    expect([inCountry('fr', 'SN', 'Sénégal'), inCountry('fr', 'CI', 'Côte d’Ivoire'), inCountry('en', 'KE', 'Kenya')]).toEqual(['au Sénégal', 'en Côte d’Ivoire', 'in Kenya']);
  });
});

describe('an amount written without its currency', () => {
  it('is read in the currency of the country, when there is only one', () => {
    expect(bareAmount('si un client paie 50000 au Sénégal', 'SN', reference)).toEqual({ amount: 50000, currency: 'XOF' });
    expect(bareAmount('entre 500 et 2000', 'SN', reference)).toBeNull();
    expect(bareAmount('mes 30 clients', 'SN', reference)).toBeNull();
  });
});

describe('a message that asks for nothing', () => {
  it('is recognised without the model, only when it is the whole message', () => {
    const intents = ['Bonjour', 'salut 👋', 'Bonsoir, comment ça va ?', 'merci beaucoup !', 'au revoir', 'tu es qui ?', 'what can you do'].map((message) => smallTalk(message)?.intent);

    expect(intents).toEqual(['greet', 'greet', 'greet', 'thank', 'bye', 'help', 'help']);
    expect(smallTalk('bonjour, je vends au Togo')).toBeNull();
    expect(smallTalk('merci de me dire les frais')).toBeNull();
    expect(smallTalk('non')?.intent).toBe('help');
    expect(smallTalk('non', true)).toBeNull();
  });
});
