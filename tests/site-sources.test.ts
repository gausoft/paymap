import { describe, expect, it } from 'vitest';

import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { sectionSourceKeys, sourceGroups, sourceLabel } from '../src/lib/site-sources';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';

const RECORD = providerSchema.parse(
  provider({
    slug: 'two-pay',
    name: 'Two Pay',
    sources: {
      terms: { url: 'https://www.two.example/fr/terms/', kind: 'official_page', observed_at: '2026-11-27' },
      docs: { url: 'https://docs.two.example/payout', kind: 'official_docs', observed_at: '2026-11-27' },
      register: { url: 'https://regulator.example/sites/default/files/List%20of%20institutions.pdf', kind: 'regulator_register', observed_at: '2026-11-19' },
    },
    coverage: [
      { country: 'SN', collection: true, methods: [], currencies: ['XOF'], source: 'terms' },
      { country: 'SN', payout: true, methods: [], currencies: ['XOF'], source: 'docs' },
    ],
    capabilities: [{ kind: 'refund', source: 'docs' }],
    licences: [{ country: 'SN', regulator: 'bceao', type: 'e_money_institution', holder: 'Two Pay SA', source: 'register' }],
  }),
);

describe('sourceLabel', () => {
  it('drops the scheme, www and the trailing slash', () => {
    expect(sourceLabel('https://www.two.example/fr/terms/')).toBe('two.example/fr/terms');
    expect(sourceLabel('https://two.example')).toBe('two.example');
  });

  it('keeps the host and the readable last segment of a long path', () => {
    expect(sourceLabel('https://regulator.example/sites/default/files/List%20%20of%20institutions.pdf')).toBe('regulator.example/…/List of institutions.pdf');
  });
});

describe('sectionSourceKeys', () => {
  it('collects coverage and capability sources for the coverage section', () => {
    const keys = sectionSourceKeys(RECORD, [], [], []);

    expect(keys.coverage).toEqual(['terms', 'docs', 'docs']);
    expect(keys.licences).toEqual(['register']);
  });

  it('skips facts without a sourced value', () => {
    const keys = sectionSourceKeys(RECORD, [{ label: 'a', value: null, source: 'terms' }, { label: 'b', value: 'Oui', source: 'docs' }], [], []);

    expect(keys.onboarding).toEqual(['docs']);
  });
});

describe('sourceGroups', () => {
  it('lists each source once and writes a shared date once', () => {
    const groups = sourceGroups(RECORD, ['terms', 'docs', 'docs', 'register'], PROVIDER_FR.locale);

    expect(groups).toEqual([
      { observedAt: '27 novembre 2026', links: [{ url: 'https://www.two.example/fr/terms/', label: 'two.example/fr/terms', kind: 'official_page' }, { url: 'https://docs.two.example/payout', label: 'docs.two.example/payout', kind: 'official_docs' }] },
      { observedAt: '19 novembre 2026', links: [{ url: 'https://regulator.example/sites/default/files/List%20of%20institutions.pdf', label: 'regulator.example/…/List of institutions.pdf', kind: 'regulator_register' }] },
    ]);
  });

  it('fails on an unknown key', () => {
    expect(() => sourceGroups(RECORD, ['missing'], 'fr')).toThrow('unknown source');
  });
});
