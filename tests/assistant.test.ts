import { describe, expect, it } from 'vitest';

import { CONDITIONS } from '../src/assistant/conditions';
import { findServices } from '../src/assistant/engine';
import { assistantServices, readingReference } from '../src/assistant/prepare';
import { nextQuestion } from '../src/assistant/questions';
import { readMessage } from '../src/assistant/read-message';
import type { Criteria, Placement } from '../src/assistant/types';
import { methodKey, parseMethodKey } from '../src/lib/offer-match';
import { loadSite } from '../src/lib/site-data';
import type { Provider } from '../src/schema/provider';
import { buildSearchPayload } from '../src/search/build-payload';

const site = loadSite(process.cwd());
const reference = readingReference(buildSearchPayload(site, 'fr').index.entities, site.reference);
const services = assistantServices(site.published);

const PASSES = 'Je vends des pass pour mes événements à Abidjan, sans entreprise. Comment encaisser en ligne ?';
const IVORY_COAST: Criteria = {
  country: 'CI',
  methods: readMessage('Wave, Orange Money et Djamo', reference).methods,
  amount: { amount: 10_000, currency: 'XOF' },
  wanted: ['individuals', 'sandbox'],
};

const slugs = (rows: readonly Placement[]): string[] => rows.map((row) => row.service.slug);

describe('reading a message', () => {
  it('finds the country from a city and a wanted condition', () => {
    expect(readMessage(PASSES, reference)).toEqual({ country: 'CI', methods: [], amount: null, wanted: ['individuals'] });
  });

  it('reads payment brands with their kind', () => {
    expect(IVORY_COAST.methods.map(methodKey)).toEqual(['wallet.wave', 'mobile_money.orange-money', 'wallet.djamo']);
  });

  it.each([
    ['10 000 F', 10_000],
    ['25k', 25_000],
    ['5000 FCFA', 5000],
    ['environ 15.000 francs', 15_000],
  ])('reads "%s" as an amount in the known country', (text, amount) => {
    expect(readMessage(text, reference, 'CI').amount).toEqual({ amount, currency: 'XOF' });
  });

  it.each([
    ['1.5k', 1500],
    ['1,5k', 1500],
    ['10,000 XOF', 10_000],
    ['10000', 10_000],
  ])('reads "%s" too', (text, amount) => {
    expect(readMessage(text, reference, 'CI').amount).toEqual({ amount, currency: 'XOF' });
  });

  it.each([
    'je vends 3 produits à Lomé',
    'je vends depuis 2026 à Abidjan',
    'appelez le 0707070707 à Abidjan',
    'des formations à 5000 USD à Abidjan',
    'des formations à $5000 à Abidjan',
    '1 500 000 clients à Abidjan',
  ])('reads no amount in "%s"', (text) => {
    expect(readMessage(text, reference).amount).toBeNull();
  });

  it.each([
    ['Vodafone Cash', 'vodafone-cash'],
    ['Vodafone Cash au Ghana', 'telecel-cash'],
    ['Free Money', 'mixx-by-yas'],
    ['pay with Orange Money', 'orange-money'],
  ])('reads one brand in "%s"', (text, brand) => {
    expect(readMessage(text, reference).methods.map((method) => method.brand)).toEqual([brand]);
  });

  it('keeps the brand when a message also names its kind', () => {
    expect(readMessage('mobile money et Orange Money à Abidjan', reference).methods).toEqual([{ kind: 'mobile_money', brand: 'orange-money' }]);
  });

  it('does not ask for public documentation when "api" is only mentioned', () => {
    expect(readMessage('j’utilise l’API de mon site à Abidjan', reference).wanted).toEqual([]);
  });

  it('gives no amount without a currency to price it in', () => {
    expect(readMessage('10 000 F', reference).amount).toBeNull();
  });

  it('reads a whole request at once', () => {
    expect(readMessage('je vends des formations depuis Dakar, sans société, paiement Orange Money 25k', reference)).toEqual({
      country: 'SN',
      methods: [{ kind: 'mobile_money', brand: 'orange-money' }],
      amount: { amount: 25_000, currency: 'XOF' },
      wanted: ['individuals'],
    });
  });

  it.each(['pas encore d’entreprise', 'je suis étudiant', 'sans registre de commerce', 'sans papiers d’entreprise', 'à titre personnel', 'activité informelle', 'non enregistré', 'micro-entrepreneur'])('reads "%s" as no company', (words) => {
    expect(readMessage(`Je vends à Abidjan, ${words}`, reference).wanted).toContain('individuals');
  });

  it.each(['I am a student', 'I am self-employed', 'I am a sole proprietor', 'I work as a freelancer'])('reads "%s" as no company', (words) => {
    expect(readMessage(words, reference).wanted).toContain('individuals');
  });

  it.each([
    'je vends aux particuliers',
    'mes clients sont des particuliers',
    'je vends à des particuliers',
    'je cible les particuliers',
    'je vends des cours aux étudiants',
    'mes clients sont des freelances',
    'je vends auprès des particuliers',
    'je vends pour les particuliers',
    'je travaille avec des étudiants',
    'je vends des livres pour étudiants',
    'je vends aux auto-entrepreneurs',
    'je vends aux micro-entrepreneurs',
    'je travaille avec mes étudiants',
    'je vends à mes étudiants',
    'les étudiants me paient',
    'je vends des cours d’étudiants',
    'mes étudiants me paient',
    'I work with individuals',
    'I sell to sole traders',
    'I sell to students',
    'my customers are freelancers',
    'j’ai une entreprise',
  ])('does not take "%s" as no company', (words) => {
    expect(readMessage(`Je vends à Abidjan, ${words}`, reference).wanted).not.toContain('individuals');
  });

  it('reads developer conditions', () => {
    expect(readMessage('sandbox et webhook signé au Cameroun avec MTN', reference).wanted).toEqual(['sandbox', 'signed_webhook']);
  });
});

describe('finding services', () => {
  const findings = findServices(services, IVORY_COAST);
  const listed = [...findings.all, ...findings.toConfirm, ...findings.partial];

  it('answers the case shown in the design', () => {
    expect([slugs(findings.all), slugs(findings.toConfirm), slugs(findings.partial)]).toEqual([['saspay'], ['digitalpaye', 'genuka-pay', 'afribapay'], ['jeko', 'chariow']]);
  });

  it('lists only services taking every method in the country', () => {
    for (const { service } of listed) {
      for (const method of IVORY_COAST.methods) expect(service.offers, service.slug).toContain(`CI:${methodKey(method)}`);
    }
  });

  it('never leaves out a service whose sheet is silent on the company', () => {
    const silent = listed.filter((row) => row.answers.some(({ id, answer }) => id === 'individuals' && answer === 'unknown'));

    expect(findings.candidates).toBe(listed.length);
    expect(silent.length).toBeGreaterThan(0);
    expect(findings.toConfirm.length).toBeGreaterThan(0);
  });

  it('leaves out and counts the services needing a company when the visitor has none', () => {
    const company = findServices(services, { ...IVORY_COAST, wanted: ['sandbox'] });
    const companyListed = [...company.all, ...company.toConfirm, ...company.partial];
    const excludedHere = companyListed.filter((row) => row.service.answers.CI?.individuals === 'no');

    expect(slugs(listed)).not.toEqual(expect.arrayContaining(['feexpay']));
    for (const row of listed) expect(row.answers.find(({ id }) => id === 'individuals')?.answer).not.toBe('no');
    expect(findings.companiesOnly).toBe(excludedHere.length);
    expect(findings.companiesOnly).toBeGreaterThan(0);

    for (const row of excludedHere) expect(slugs(listed)).not.toContain(row.service.slug);
  });

  it('leaves out every required company even when only one method threshold is kept', () => {
    const methods = ['mobile_money', 'card.gim-uemoa'].flatMap((key) => parseMethodKey(key) ?? []);
    const criteria: Criteria = { country: 'CI', methods, amount: null, wanted: ['individuals'] };
    const without = findServices(services, criteria);
    const taken = (offers: readonly string[]): number => methods.filter((method) => offers.includes(`CI:${methodKey(method)}`)).length;
    const leftOut = services.filter((service) => service.answers.CI?.individuals === 'no' && taken(service.offers) >= without.methodsMet);
    const listedWithout = slugs([...without.all, ...without.toConfirm, ...without.partial]);

    expect([without.methodsAsked, without.methodsMet]).toEqual([2, 1]);
    expect(without.candidates).toBeGreaterThan(0);
    expect(without.companiesOnly).toBe(leftOut.length);
    expect(without.companiesOnly).toBeGreaterThan(1);
    for (const service of leftOut) expect(listedWithout).not.toContain(service.slug);
  });

  it('keeps every service for a visitor with a company', () => {
    const company = findServices(services, { ...IVORY_COAST, wanted: ['sandbox'] });
    const visitor = findServices(services, { country: 'CI', methods: [], amount: null, wanted: ['individuals'] });
    const everyone = findServices(services, { country: 'CI', methods: [], amount: null, wanted: [] });
    const visitorSlugs = slugs([...visitor.all, ...visitor.toConfirm, ...visitor.partial]);
    const everyoneSlugs = slugs([...everyone.all, ...everyone.toConfirm, ...everyone.partial]);
    const required = services.filter((service) => service.answers.CI?.individuals === 'no');

    expect(company.companiesOnly).toBe(0);
    expect(company.candidates).toBe(findings.candidates + findings.companiesOnly);

    expect(visitor.companiesOnly).toBe(required.length);
    expect(visitor.candidates).toBe(everyone.candidates - required.length);
    for (const service of required) {
      expect(visitorSlugs).not.toContain(service.slug);
      expect(everyoneSlugs).toContain(service.slug);
    }
  });

  it('keeps each group to its rule', () => {
    for (const row of findings.all) expect(row.answers.every(({ answer }) => answer === 'yes')).toBe(true);
    for (const row of findings.toConfirm) expect(row.answers.some(({ answer }) => answer === 'unknown') && row.answers.every(({ answer }) => answer === 'yes' || answer === 'unknown')).toBe(true);
    for (const row of findings.partial) expect(row.answers.some(({ answer }) => answer === 'no' || answer === 'partial')).toBe(true);
  });

  it('counts country and methods as met', () => {
    expect(findings.all.map((row) => `${row.met}/${row.total}`)).toEqual(['4/4']);
    expect(findings.partial.map((row) => `${row.met}/${row.total}`)).toEqual(['3/4', '3/4']);
  });

  it('prices each method from the published fees only', () => {
    const jeko = findings.partial.find((row) => row.service.slug === 'jeko');

    expect(jeko?.quotes.map(({ quote }) => quote?.fee)).toEqual([150, 150, 150]);
    expect(findings.toConfirm.find((row) => row.service.slug === 'afribapay')?.quotes.every(({ quote }) => quote === null)).toBe(true);
  });

  it('keeps those taking the most methods when none takes them all', () => {
    const methods = [{ kind: 'wallet' as const, brand: 'djamo' }, { kind: 'mobile_money' as const, brand: 'mpesa' }];
    const wide = findServices(services, { ...IVORY_COAST, methods });

    expect([wide.methodsAsked, wide.methodsMet]).toEqual([2, 1]);
    expect(wide.candidates).toBeGreaterThan(0);
    expect([...wide.all, ...wide.toConfirm]).toEqual([]);
    for (const row of wide.partial) {
      expect(row.met).toBeLessThan(row.total);
      expect(row.missing).toHaveLength(1);
    }
  });

  it('puts a service lacking a method in partial even when every condition is a yes', () => {
    const wide = findServices(services, { ...IVORY_COAST, methods: [{ kind: 'wallet', brand: 'djamo' }, { kind: 'mobile_money', brand: 'mpesa' }], wanted: [] });

    expect(wide.all).toEqual([]);
    expect(wide.partial.length).toBe(wide.candidates);
  });

  it('answers nothing before a country is known', () => {
    expect(findServices(services, { ...IVORY_COAST, country: null }).candidates).toBe(0);
  });
});

describe('reading a sheet', () => {
  const settlement = CONDITIONS.find((condition) => condition.id === 'automatic_settlement');
  const [sample] = site.published;
  const withDelays = (triggers: ReadonlyArray<'automatic' | 'on_request' | undefined>): Provider => ({
    ...(sample as Provider),
    settlements: triggers.map((trigger) => ({ country: 'CI', destination: 'mobile_money', trigger, min: 0, max: 1, unit: 'business_days', source: 'x' })),
  });

  it.each([
    [['automatic'], 'yes'],
    [['on_request'], 'no'],
    [['automatic', 'on_request'], 'partial'],
    [[undefined], 'unknown'],
    [[], 'unknown'],
  ] as const)('reads payout triggers %j as %s', (triggers, answer) => {
    expect(settlement?.answer(withDelays(triggers), 'CI')).toBe(answer);
  });

  it('reads the company condition only in the countries its source names', () => {
    const individuals = CONDITIONS.find((condition) => condition.id === 'individuals');
    const mixx = site.published.find((provider) => provider.slug === 'mixx-by-yas') as Provider;
    const scoped = {
      ...(sample as Provider),
      onboarding: { ...(sample as Provider).onboarding, individuals_allowed: { value: false, countries: ['CI'], source: 'x' } },
    } as Provider;

    expect(individuals?.answer(mixx, 'TZ')).toBe('yes');
    expect(individuals?.answer(mixx, 'TG')).toBe('unknown');
    expect(individuals?.answer(scoped, 'CI')).toBe('no');
    expect(individuals?.answer(scoped, 'SN')).toBe('unknown');
  });
});

describe('asking questions', () => {
  const fromMessage: Criteria = { ...readMessage(PASSES, reference) };

  it('asks for the methods once the message gave the country and the profile', () => {
    expect(nextQuestion('seller', fromMessage, [])).toBe('methods');
  });

  it('skips what is asked or settled, then stops', () => {
    expect(nextQuestion('seller', fromMessage, ['methods', 'amount'])).toBe('sandbox');
    expect(nextQuestion('seller', fromMessage, ['methods', 'amount', 'sandbox'])).toBeNull();
  });

  it('asks a developer about integration', () => {
    expect(nextQuestion('developer', fromMessage, ['methods', 'sandbox'])).toBe('public_docs');
  });
});
