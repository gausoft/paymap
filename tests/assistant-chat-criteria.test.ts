import { describe, expect, it } from 'vitest';

import { answered, merged } from '../src/assistant/ui/chat-criteria';
import type { Criteria } from '../src/assistant/types';
import type { MethodChoice } from '../src/lib/offer-types';

const ORANGE: MethodChoice = { kind: 'mobile_money', brand: 'orange-money' };
const WAVE: MethodChoice = { kind: 'wallet', brand: 'wave' };
const MOBILE: MethodChoice = { kind: 'mobile_money' };

const SENEGAL: Criteria = { country: 'SN', methods: [WAVE], amount: { amount: 10_000, currency: 'XOF' }, wanted: ['sandbox'] };
const reading = (part: Partial<Criteria>): Criteria => ({ country: null, methods: [], amount: null, wanted: [], ...part });

describe('merging a typed message into the conversation', () => {
  it('starts methods and amount over when the country changes', () => {
    expect(merged(SENEGAL, reading({ country: 'GH' }))).toEqual({ country: 'GH', methods: [], amount: null, wanted: ['sandbox'] });
  });

  it('keeps only the methods of the new country when it names some', () => {
    expect(merged(SENEGAL, reading({ country: 'CI', methods: [ORANGE] })).methods).toEqual([ORANGE]);
  });

  it('adds methods up in the same country', () => {
    expect(merged(SENEGAL, reading({ methods: [ORANGE] })).methods).toEqual([WAVE, ORANGE]);
  });

  it('lets a brand replace its bare kind', () => {
    const first = merged(reading({ country: 'CI' }), reading({ methods: [MOBILE] }));

    expect(merged(first, reading({ methods: [ORANGE] })).methods).toEqual([ORANGE]);
  });

  it('keeps the amount when the country stays', () => {
    expect(merged(SENEGAL, reading({ wanted: ['individuals'] })).amount).toEqual(SENEGAL.amount);
  });
});

describe('answering a question with a chip', () => {
  const payload = { display: { countries: [{ code: 'GH', currency: 'GHS' }] } } as unknown as Parameters<typeof answered>[3];

  it('starts methods and amount over for another country', () => {
    expect(answered(SENEGAL, 'country', ['GH'], payload)).toMatchObject({ country: 'GH', methods: [], amount: null });
  });

  it('keeps everything when the same country is chosen', () => {
    expect(answered(SENEGAL, 'country', ['SN'], payload)).toBe(SENEGAL);
  });
});
