import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { integrationFacts, onboardingFacts } from '../src/lib/site-facts';
import { bandText, formatMoney, sourceLink } from '../src/lib/site-format';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const RECORD = providerSchema.parse(
  provider({
    sources: { evidence: SOURCE },
    integration: { public_docs: { value: true, source: 'evidence' }, official_sdks: { value: [], source: 'evidence' } },
    onboarding: { days: { value: { min: 2, max: 5 }, source: 'evidence' }, security_deposit: { value: false, source: 'evidence' } },
  }),
);

function valueOf(facts: ReturnType<typeof integrationFacts>, label: string): string | null | undefined {
  return facts.find((fact) => fact.label === label)?.value;
}

describe('provider sheet strings', () => {
  it('labels integration facts in English', () => {
    const facts = integrationFacts(RECORD, providerStrings('en'));

    expect(valueOf(facts, 'Public documentation')).toBe('Yes');
    expect(valueOf(facts, 'Official SDKs')).toBe('None');
    expect(valueOf(onboardingFacts(RECORD, providerStrings('en')), 'Time to open an account')).toBe('2 to 5 days');
  });

  it('labels integration facts in French', () => {
    const strings = providerStrings('fr');
    const facts = integrationFacts(RECORD, strings);

    expect(valueOf(facts, 'Documentation publique')).toBe('Oui');
    expect(valueOf(facts, 'SDK officiels')).toBe('Aucun');
    expect(valueOf(onboardingFacts(RECORD, strings), 'Délai d’ouverture du compte')).toBe('2 à 5 jours');
    expect(valueOf(onboardingFacts(RECORD, strings), 'Dépôt de garantie')).toBe('Non');
  });

  it('writes sentences and source labels in the page language', () => {
    expect(providerStrings('fr').basedIn('Côte d’Ivoire')).toBe('Siège : Côte d’Ivoire');
    expect(providerStrings('en').basedIn('Togo')).toBe('Based in Togo');
    expect(sourceLink(RECORD, 'evidence', providerStrings('fr')).label).not.toBe(sourceLink(RECORD, 'evidence', providerStrings('en')).label);
  });

  it('groups thousands with a space in French', () => {
    expect(formatMoney({ amount: 54171, currency: 'XOF' }, 'fr').replace(/\s/g, ' ')).toBe('54 171 XOF');
    expect(formatMoney({ amount: 54171, currency: 'XOF' }, 'en')).toBe('54,171 XOF');
  });

  it('reads an open amount band in French', () => {
    const fee = { band: { from: { amount: 1000, currency: 'XOF' } } } as Parameters<typeof bandText>[0];

    expect(bandText(fee, providerStrings('fr')).startsWith('À partir de')).toBe(true);
  });
});
