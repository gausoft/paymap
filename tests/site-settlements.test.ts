import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { disputedCountries, settlementFacts } from '../src/lib/site-settlements';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';

const SOURCES = {
  help: { url: 'https://help.two.example/payouts', kind: 'official_page', observed_at: '2026-12-02' },
  pricing: { url: 'https://two.example/pricing', kind: 'official_page', observed_at: '2026-12-02' },
};

function record(settlements: unknown[]): ReturnType<typeof providerSchema.parse> {
  return providerSchema.parse(provider({ sources: SOURCES, settlements }));
}

describe('settlementFacts', () => {
  it('says each delay in words, instant when it is zero', () => {
    const facts = settlementFacts(
      record([
        { destination: 'balance', min: 0, max: 0, unit: 'minutes', source: 'help' },
        { destination: 'mobile_money', min: 0, max: 24, unit: 'hours', source: 'help' },
        { destination: 'bank_account', min: 2, max: 3, unit: 'business_days', source: 'pricing' },
        { country: 'CI', destination: 'bank_account', min: 1, max: 1, unit: 'business_days', source: 'pricing' },
      ]),
      PROVIDER_FR,
    );

    expect(facts.map((fact) => [fact.label, fact.value])).toEqual([
      ['Crédit sur votre solde chez le service', 'Immédiat'],
      ['Vers votre compte mobile money', 'Jusqu’à 24 heures'],
      ['Vers votre compte bancaire', '2 à 3 jours ouvrés'],
      ['Côte d’Ivoire · vers votre compte bancaire', '1 jour ouvré'],
    ]);
  });

  it('names the page of each statement when two disagree on the same account', () => {
    const disagreeing = record([
      { country: 'CI', destination: 'bank_account', trigger: 'automatic', min: 2, max: 3, unit: 'business_days', source: 'help' },
      { country: 'CI', destination: 'any', min: 1, max: 1, unit: 'days', source: 'pricing' },
    ]);

    expect(settlementFacts(disagreeing, PROVIDER_EN).map((fact) => fact.note)).toEqual(['Automatic · Per help.two.example/payouts', 'Per two.example/pricing']);
    expect(disputedCountries(disagreeing, PROVIDER_EN)).toEqual(['Côte d’Ivoire']);
  });

  it('reads one day and 24 hours as the same delay', () => {
    const facts = settlementFacts(
      record([
        { country: 'CI', destination: 'any', min: 1, max: 1, unit: 'days', source: 'pricing' },
        { country: 'CI', destination: 'any', min: 24, max: 24, unit: 'hours', source: 'help' },
      ]),
      PROVIDER_EN,
    );

    expect(facts.every((fact) => fact.note === undefined)).toBe(true);
  });

  it('keeps apart two countries or two accounts', () => {
    const facts = settlementFacts(
      record([
        { country: 'CI', destination: 'bank_account', min: 3, max: 3, unit: 'business_days', source: 'help' },
        { country: 'NG', destination: 'bank_account', min: 1, max: 1, unit: 'business_days', source: 'help' },
        { country: 'NG', destination: 'balance', min: 0, max: 0, unit: 'minutes', source: 'help' },
      ]),
      PROVIDER_EN,
    );

    expect(facts.every((fact) => fact.note === undefined)).toBe(true);
  });
});

describe('settlement schema', () => {
  it('refuses a minimum above the maximum', () => {
    const parsed = providerSchema.safeParse(provider({ sources: SOURCES, settlements: [{ destination: 'any', min: 3, max: 1, unit: 'days', source: 'help' }] }));

    expect(parsed.success).toBe(false);
  });
});
