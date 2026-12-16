import { describe, expect, it } from 'vitest';

import { writtenIn } from '../src/assistant/language';

describe('the language of a message', () => {
  it('is read from its everyday words', () => {
    const french = ['Hubtel signe-t-il ses webhooks ?', 'wsh je vends des sneakers à Abidjan', 'Bonjour', 'c’est quoi un agrégateur ?'];
    const english = ['Is PayDunya okay for a student without a company in Senegal?', 'no wahala, I dey sell phone for Lagos', 'Hello', 'what is a webhook'];

    expect(french.map(writtenIn)).toEqual(french.map(() => 'fr'));
    expect(english.map(writtenIn)).toEqual(english.map(() => 'en'));
  });

  it('is left alone when the words do not tell', () => {
    expect(['Wave', '10 000 F', 'Côte d’Ivoire', 'FedaPay KKiaPay', 'MoMo Pay', 'Apple Pay'].map(writtenIn)).toEqual([null, null, null, null, null, null]);
  });
});
