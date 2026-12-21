import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { checkDataset } from '../src/lib/check-dataset';
import { disputedCountries, settlementFacts } from '../src/lib/site-settlements';
import { providerSchema } from '../src/schema/provider';
import { dataset, paths, provider } from './fixtures/build';

const SOURCES = {
  help: { url: 'https://help.two.example/payouts', kind: 'official_page', observed_at: '2026-12-02' },
  pricing: { url: 'https://two.example/pricing', kind: 'official_page', observed_at: '2026-12-02' },
};

function record(settlements: unknown[]): ReturnType<typeof providerSchema.parse> {
  return providerSchema.parse(provider({ sources: SOURCES, settlements }));
}

/** Two statements about the same account in Côte d’Ivoire are reported as disagreeing. */
function disputed(a: Record<string, unknown>, b: Record<string, unknown>): boolean {
  const base = { country: 'CI', destination: 'bank_account' };

  return disputedCountries(record([{ ...base, ...a, source: 'help' }, { ...base, ...b, source: 'pricing' }]), PROVIDER_EN).length > 0;
}

describe('settlementFacts', () => {
  it('says each delay in words: instant, up to, a range, singular and plural', () => {
    const facts = settlementFacts(
      record([
        { destination: 'balance', min: 0, max: 0, unit: 'minutes', source: 'help' },
        { destination: 'mobile_money', min: 0, max: 24, unit: 'hours', source: 'help' },
        { destination: 'bank_account', min: 2, max: 3, unit: 'business_days', source: 'pricing' },
        { country: 'CI', destination: 'bank_account', min: 1, max: 1, unit: 'business_days', source: 'pricing' },
        { country: 'CI', destination: 'mobile_money', min: 0, max: 1, unit: 'hours', source: 'help' },
        { country: 'BJ', destination: 'any', min: 0, max: 72, unit: 'business_hours', source: 'help' },
      ]),
      PROVIDER_FR,
    );

    expect(facts.map((fact) => [fact.label, fact.value])).toEqual([
      ['Crédit sur votre solde chez le service', 'Immédiat'],
      ['Vers votre compte mobile money', 'Jusqu’à 24 heures'],
      ['Vers votre compte bancaire', '2 à 3 jours ouvrés'],
      ['Bénin', 'Jusqu’à 72 heures ouvrées'],
      ['Côte d’Ivoire · vers votre compte mobile money', 'Jusqu’à 1 heure'],
      ['Côte d’Ivoire · vers votre compte bancaire', '1 jour ouvré'],
    ]);
  });

  it('names the page of each statement when two cannot both be true', () => {
    const facts = settlementFacts(
      record([
        { country: 'CI', destination: 'bank_account', trigger: 'automatic', min: 3, max: 3, unit: 'business_days', source: 'help' },
        { country: 'CI', destination: 'any', min: 0, max: 24, unit: 'hours', source: 'pricing' },
      ]),
      PROVIDER_EN,
    );

    expect(facts.map((fact) => fact.tags)).toEqual([['Automatic', 'Per help.two.example/payouts'], ['Per two.example/pricing']]);
  });
});

describe('disputedCountries', () => {
  it('flags delays that cannot overlap', () => {
    expect(disputed({ min: 3, max: 3, unit: 'business_days' }, { min: 0, max: 24, unit: 'hours' })).toBe(true);
    expect(disputed({ min: 0, max: 0, unit: 'minutes' }, { min: 2, max: 3, unit: 'days' })).toBe(true);
  });

  it('accepts delays that can both be true, whatever their units', () => {
    expect(disputed({ min: 1, max: 1, unit: 'days' }, { min: 24, max: 24, unit: 'hours' })).toBe(false);
    expect(disputed({ min: 1, max: 1, unit: 'days' }, { min: 1, max: 5, unit: 'business_days' })).toBe(false);
    expect(disputed({ min: 0, max: 0, unit: 'business_days' }, { min: 0, max: 0, unit: 'minutes' })).toBe(false);
    expect(disputed({ min: 3, max: 3, unit: 'days' }, { min: 1, max: 1, unit: 'business_days' })).toBe(false);
    expect(disputed({ min: 0, max: 72, unit: 'business_hours' }, { min: 5, max: 5, unit: 'days' })).toBe(false);
  });

  it('keeps apart an automatic delay and one on request', () => {
    expect(disputed({ trigger: 'automatic', min: 3, max: 3, unit: 'business_days' }, { trigger: 'on_request', min: 0, max: 0, unit: 'minutes' })).toBe(false);
  });

  it('keeps apart two countries, two accounts, and a statement that names no country', () => {
    const facts = record([
      { country: 'CI', destination: 'bank_account', min: 3, max: 3, unit: 'business_days', source: 'help' },
      { country: 'NG', destination: 'bank_account', min: 0, max: 1, unit: 'hours', source: 'help' },
      { country: 'CI', destination: 'balance', min: 0, max: 0, unit: 'minutes', source: 'help' },
      { destination: 'bank_account', min: 0, max: 1, unit: 'hours', source: 'pricing' },
    ]);

    expect(disputedCountries(facts, PROVIDER_EN)).toEqual([]);
  });

  it('lists statements naming no country as an empty place', () => {
    const facts = record([
      { destination: 'mobile_money', min: 0, max: 0, unit: 'minutes', source: 'help' },
      { destination: 'mobile_money', min: 3, max: 3, unit: 'days', source: 'pricing' },
    ]);

    expect(disputedCountries(facts, PROVIDER_EN)).toEqual(['']);
  });
});

describe('settlement schema and references', () => {
  it('refuses a minimum above the maximum and a fraction', () => {
    const parse = (row: Record<string, unknown>): boolean => providerSchema.safeParse(provider({ sources: SOURCES, settlements: [{ destination: 'any', unit: 'days', source: 'help', ...row }] })).success;

    expect(parse({ min: 3, max: 1 })).toBe(false);
    expect(parse({ min: 0, max: 1.5 })).toBe(false);
    expect(parse({ min: 0, max: 1 })).toBe(true);
  });

  it('reports a country missing from the reference data', () => {
    const issues = checkDataset(dataset(provider({ sources: SOURCES, settlements: [{ country: 'ZZ', destination: 'any', min: 0, max: 1, unit: 'days', source: 'help' }] })));

    expect(paths(issues)).toContain('settlements.0.country');
  });
});
