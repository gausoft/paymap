import { describe, expect, it } from 'vitest';

import { initialState, keptMethod, methodGroups } from '../src/lib/hero-select';
import type { HeroData, HeroProvider } from '../src/lib/hero-types';
import type { PointLevel, TransparencyPoint } from '../src/lib/transparency-types';
import { TRANSPARENCY_POINTS } from '../src/lib/transparency-types';

const POINTS = Object.fromEntries(TRANSPARENCY_POINTS.map((point) => [point, 'no'])) as Record<TransparencyPoint, PointLevel>;

function provider(slug: string, offers: string[]): HeroProvider {
  return { slug, name: slug, href: `/${slug}`, initial: 'A', tone: 0, score: 0, points: POINTS, offers, individuals: true, fees: [], licences: [] };
}

const DATA: HeroData = {
  providers: [
    provider('branded', ['CI:mobile_money', 'CI:mobile_money.wave', 'SN:mobile_money', 'SN:mobile_money.wave']),
    provider('plain', ['CI:mobile_money', 'CI:card', 'CI:bank_transfer', 'TG:mobile_money']),
  ],
  countries: [],
  methods: [
    { key: 'card', kind: 'card', name: 'Card' },
    { key: 'mobile_money', kind: 'mobile_money', name: 'Mobile money' },
    { key: 'mobile_money.wave', kind: 'mobile_money', name: 'Wave' },
    { key: 'bank_transfer', kind: 'bank_transfer', name: 'Bank transfer' },
  ],
  kinds: { card: 'Card', mobile_money: 'Mobile money', bank_transfer: 'Bank transfer' } as HeroData['kinds'],
  initial: { country: 'CI', methods: ['mobile_money.wave'], amount: 10000, profile: 'individual' },
};

function keys(country: string): string[][] {
  return methodGroups(DATA, country).map((group) => group.methods.map((method) => method.key));
}

describe('methodGroups', () => {
  it('names the brands of a kind without the bare kind next to them', () => {
    expect(keys('CI')).toEqual([['card'], ['mobile_money.wave'], ['bank_transfer']]);
  });

  it('offers the bare kind when no brand of it is collected in the country', () => {
    expect(keys('TG')).toEqual([['mobile_money']]);
  });
});

describe('keptMethod', () => {
  it('keeps the same method when the new country offers it', () => {
    expect(keptMethod(DATA, 'SN', 'mobile_money.wave')).toBe('mobile_money.wave');
  });

  it('falls back to the bare kind, then to a brand of the same kind', () => {
    expect(keptMethod(DATA, 'TG', 'mobile_money.wave')).toBe('mobile_money');
    expect(keptMethod(DATA, 'SN', 'mobile_money')).toBe('mobile_money.wave');
  });

  it('falls back to the first method offered when the kind is missing', () => {
    expect(keptMethod(DATA, 'TG', 'card')).toBe('mobile_money');
  });
});

describe('initialState', () => {
  const priced = (slug: string, offers: string[], fees: HeroProvider['fees']): HeroProvider => ({ ...provider(slug, offers), fees });
  const card = (country: string, percent: number): HeroProvider['fees'][number] => ({ country, kind: 'card', percent, observed: '2026-11-27' });
  const base = {
    countries: [{ code: 'CI', name: 'CI', currency: 'XOF' }],
    methods: DATA.methods,
    kinds: DATA.kinds,
  };

  it('opens on a fee card that compares two providers when the preferred choice prices only one', () => {
    const providers = [
      priced('alone', ['CI:mobile_money.wave', 'CI:card'], [{ country: 'CI', kind: 'mobile_money', percent: 1, observed: '2026-11-27' }, card('CI', 2)]),
      priced('other', ['CI:card'], [card('CI', 3)]),
    ];
    const state = initialState({ ...base, providers }, DATA.initial);

    expect(state).toMatchObject({ country: 'CI', methods: ['card'] });
  });

  it('keeps the preferred choice when it already compares two providers', () => {
    const wave = { country: 'CI', kind: 'mobile_money' as const, percent: 1, observed: '2026-11-27' };
    const providers = [priced('a', ['CI:mobile_money.wave'], [wave]), priced('b', ['CI:mobile_money.wave'], [wave])];

    expect(initialState({ ...base, providers }, DATA.initial)).toEqual(DATA.initial);
  });

  it('keeps the preferred country when another country compares as many providers', () => {
    const countries = [{ code: 'SN', name: 'SN', currency: 'XOF' }, ...base.countries];
    const providers = [priced('a', ['SN:card', 'CI:card'], [card('SN', 2), card('CI', 2)]), priced('b', ['SN:card', 'CI:card'], [card('SN', 3), card('CI', 3)])];

    expect(initialState({ ...base, countries, providers }, DATA.initial).country).toBe('CI');
  });
});
