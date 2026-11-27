import { describe, expect, it } from 'vitest';

import { HOME_FR } from '../src/i18n/home-fr';
import { quoteFee } from '../src/lib/fee-quote';
import type { FeeRule } from '../src/lib/fee-quote-types';
import { licenceLabel, orderedPoints, pricedLabel, sealStyle, sealText } from '../src/lib/hero-format';
import type { FeeRow, HeroProvider } from '../src/lib/hero-types';
import type { PointLevel, TransparencyPoint } from '../src/lib/transparency-types';
import { TRANSPARENCY_POINTS } from '../src/lib/transparency-types';

const STRINGS = HOME_FR.hero.picker;
const POINTS = Object.fromEntries(TRANSPARENCY_POINTS.map((point) => [point, 'no'])) as Record<TransparencyPoint, PointLevel>;

function provider(licences: HeroProvider['licences']): HeroProvider {
  return { slug: 'a', name: 'A', href: '/a', initial: 'A', tone: 0, score: 0, points: POINTS, offers: [], individuals: true, fees: [], licences };
}

function row(observed: string): FeeRow {
  return { provider: provider([]), fee: 100, observed };
}

describe('licenceLabel', () => {
  const senegal = { country: 'SN', countryName: 'Sénégal', regulator: 'BCEAO' };

  it('names the regulator alone for a licence in the chosen country', () => {
    expect(licenceLabel(STRINGS, provider([senegal]), 'SN')).toBe('Agréé BCEAO');
  });

  it('names the country of a licence granted elsewhere', () => {
    expect(licenceLabel(STRINGS, provider([senegal]), 'CI')).toBe('Agréé BCEAO · Sénégal');
  });

  it('is empty without a licence', () => {
    expect(licenceLabel(STRINGS, provider([]), 'CI')).toBe('');
  });
});

describe('sealText', () => {
  const senegal = { country: 'SN', countryName: 'Sénégal', regulator: 'BCEAO', seal: { fill: '#f6b738', ink: '#512b1e' } };

  it('reads the regulator alone in the chosen country and adds the country elsewhere', () => {
    expect(sealText(provider([senegal]), 'SN')).toBe('BCEAO');
    expect(sealText(provider([senegal]), 'CI')).toBe('BCEAO · Sénégal');
  });

  it('takes the regulator colours when they are recorded', () => {
    expect(sealStyle(provider([senegal]), 'SN')).toBe('--seal-fill:#f6b738;--seal-ink:#512b1e');
    expect(sealStyle(provider([{ country: 'SN', countryName: 'Sénégal', regulator: 'BCEAO' }]), 'SN')).toBe('');
  });
});

describe('pricedLabel', () => {
  it('gives one day when every row was read the same day', () => {
    expect(pricedLabel(STRINGS, [row('2026-11-04'), row('2026-11-04')])).toBe('Tarifs publiés, relevés le 04/11/2026');
  });

  it('gives the oldest and newest days otherwise', () => {
    expect(pricedLabel(STRINGS, [row('2026-11-04'), row('2026-10-20')])).toBe('Tarifs publiés, relevés du 20/10/2026 au 04/11/2026');
  });

  it('is empty without rows', () => {
    expect(pricedLabel(STRINGS, [])).toBe('');
  });
});

describe('quoteFee', () => {
  const rules: FeeRule[] = [
    { country: 'CI', kind: 'card', percent: 3, observed: '2026-10-20' },
    { country: 'CI', kind: 'card', percent: 2, observed: '2026-11-04' },
  ];

  it('keeps the day of the lowest rule', () => {
    expect(quoteFee(rules, 'CI', { kind: 'card' }, { amount: 10_000, currency: 'XOF' })).toEqual({ fee: 200, observed: '2026-11-04' });
  });

  it('keeps the latest day when two rules cost the same', () => {
    const tied: FeeRule[] = [
      { country: 'CI', kind: 'card', percent: 2, observed: '2026-10-20' },
      { country: 'CI', kind: 'card', percent: 2, observed: '2026-11-04' },
    ];

    expect(quoteFee(tied, 'CI', { kind: 'card' }, { amount: 10_000, currency: 'XOF' })?.observed).toBe('2026-11-04');
  });

  it('is null when no rule applies', () => {
    expect(quoteFee(rules, 'SN', { kind: 'card' }, { amount: 10_000, currency: 'XOF' })).toBeNull();
  });
});

describe('orderedPoints', () => {
  it('puts what the provider publishes first and what it lacks last, in the index order', () => {
    const points = { ...POINTS, sandbox: 'yes', pricing: 'yes', webhooks: 'partial' } as const;

    expect(orderedPoints(points)).toEqual(['sandbox', 'pricing', 'webhooks', 'docs', 'sdks', 'status']);
  });
});
