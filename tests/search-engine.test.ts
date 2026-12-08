import { describe, expect, it } from 'vitest';

import { describesCollection } from '../src/lib/offer-match';
import { loadSite } from '../src/lib/site-data';
import { buildSearchPayload } from '../src/search/build-payload';
import { FEATURES } from '../src/search/features';
import { search } from '../src/search/search';
import type { ProviderHit } from '../src/search/types';

const site = loadSite(process.cwd());
const { published } = site;
const payload = buildSearchPayload(site, 'fr');
const { index } = payload;

const hits = (text: string): readonly ProviderHit[] => search(index, text).hits;
const slugs = (text: string): string[] => hits(text).map((hit) => hit.slug).sort();
const providersWhere = (test: (provider: (typeof published)[number]) => boolean): string[] => published.filter(test).map(({ slug }) => slug).sort();

describe('declared features', () => {
  it.each(FEATURES.map((feature) => [feature.id, feature] as const))('%s finds exactly the providers whose sheet states it', (_id, feature) => {
    for (const words of feature.words) expect(slugs(words), words).toEqual(providersWhere(feature.test));
  });

  it('never counts an unknown or a "none" as a sandbox', () => {
    expect(slugs('sandbox')).toEqual(providersWhere(({ integration }) => ['self_serve', 'after_kyc'].includes(integration.sandbox?.value ?? '')));
  });

  it('tells a sandbox open to all from one behind an approval', () => {
    for (const { slug, reasons } of hits('sandbox')) {
      const access = published.find((provider) => provider.slug === slug)?.integration.sandbox?.value;

      expect(reasons).toEqual([access === 'self_serve' ? 'Sandbox sans validation' : 'Sandbox après validation du compte']);
    }
  });

  it('finds the languages of official SDKs without declaring them', () => {
    expect(slugs('sdk flutter')).toEqual(providersWhere(({ integration }) => integration.official_sdks?.value.includes('Flutter') === true));
  });

  it('leaves out the licence of a partner', () => {
    expect(slugs('agréé bceao')).toEqual(providersWhere(({ licences }) => licences.some((licence) => licence.regulator === 'bceao' && licence.partner !== true)));
  });
});

describe('names and places', () => {
  it.each([
    ['fedapai', 'fedapay'],
    ['kkia pay', 'kkiapay'],
    ['notchpay', 'notchpay'],
    ['flutterwav', 'flutterwave'],
  ])('%s finds %s', (text, slug) => expect(slugs(text)).toEqual([slug]));

  it('says when a name was guessed', () => {
    expect(search(index, 'fedapai').query.parts[0]?.guessed).toBe(true);
    expect(search(index, 'fedapay').query.parts[0]?.guessed).toBe(false);
  });

  it.each([
    ['Abidjan', 'Côte d’Ivoire'],
    ['lome', 'Togo'],
    ['RDC', 'Congo-Kinshasa'],
    ['BJ', 'Bénin'],
    ['flooz', 'moov money'],
    ['tmoney', 'mixx by yas'],
  ])('%s is %s', (alias, name) => {
    expect(slugs(alias).length).toBeGreaterThan(0);
    for (const slug of slugs(alias)) expect(slugs(name)).toContain(slug);
  });

  it('keeps both Congos apart only when asked to', () => {
    expect(slugs('congo')).toEqual([...new Set([...slugs('RDC'), ...slugs('Brazzaville')])].sort());
  });

  it('reads a currency in the coverage, not in the membership of a union', () => {
    expect(slugs('XOF')).toEqual(providersWhere(({ coverage }) => coverage.some((entry) => entry.currencies.includes('XOF'))));
    expect(slugs('fcfa')).toEqual(providersWhere(({ coverage }) => coverage.some((entry) => entry.currencies.some((code) => code === 'XOF' || code === 'XAF'))));
  });

  it('takes "momo" as mobile money at large', () => {
    expect(slugs('momo')).toEqual(slugs('mobile money'));
  });

  it('puts the provider named first', () => {
    expect(hits('wave')[0]?.slug).toBe('wave');
  });
});

describe('words that must not mislead', () => {
  it.each(['sans sdk', 'sans webhook', 'sans agrément', 'pas de sandbox', 'no sandbox', 'without sdk', 'not regulated', 'no licence'])('%s is not answered with its opposite', (text) => {
    expect(hits(text)).toEqual([]);
    expect(search(index, text).query.negated).toHaveLength(1);
  });

  it('still reads a declared phrase that starts with a negation', () => {
    expect(slugs('sans société')).toEqual(slugs('particulier'));
  });

  it.each(['elle', 'com', 'dev', 'afrique', 'ligne', 'entre', 'paiement en ligne', 'online payments', 'mode de paiement'])('%s finds nothing on its own', (text) => {
    expect(hits(text)).toEqual([]);
  });

  it('drops small words without changing the answer', () => {
    expect(slugs('quels pays pour orange money')).toEqual(slugs('orange money'));
    expect(slugs('je ne veux que wave')).toEqual(slugs('wave'));
  });

  it('reads a country code alone or in capitals', () => {
    expect(slugs('ne')).toEqual(slugs('Niger'));
    expect(slugs('BJ carte')).toEqual(slugs('bénin carte'));
  });
});

describe('a name being typed', () => {
  it('finds a provider from the third letter of its name, whatever the letters also mean', () => {
    const missing = published.flatMap(({ slug, name }) => {
      const first = name.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '').split(/[^a-z0-9]+/)[0] ?? '';

      return Array.from({ length: Math.max(first.length - 2, 0) }, (_, i) => first.slice(0, i + 3)).filter((typed) => !slugs(typed).includes(slug)).map((typed) => `${typed} (${slug})`);
    });

    expect(missing).toEqual([]);
  });

  it.each([
    ['mon', 'monniz'],
    ['fee', 'feexpay'],
    ['flutter', 'flutterwave'],
    ['not', 'notchpay'],
    ['pas', 'passerelle'],
    ['pays', 'paystack'],
  ])('%s, a small word, a negation or a keyword, still finds %s', (typed, slug) => expect(slugs(typed)).toContain(slug));

  it('keeps a whole name ahead of a longer one it starts', () => {
    expect(slugs('Niger')).toEqual(providersWhere(({ coverage }) => coverage.some((entry) => entry.country === 'NE')));
  });

  it('keeps a sentence a sentence', () => {
    expect(slugs('paydunya fees')).toEqual(['paydunya']);
    expect(search(index, 'pas de sandbox').query.negated).toHaveLength(1);
    expect(slugs('sdk flutter')).toEqual(providersWhere(({ integration }) => integration.official_sdks?.value.includes('Flutter') === true));
  });
});

describe('a provider and what to see of it', () => {
  it.each([
    ['paydunya fees', 'paydunya', 'fees'],
    ['paydunya licences', 'paydunya', 'licences'],
    ['paydunya status', 'paydunya', 'integration'],
    ['jeko sandbox', 'jeko', 'integration'],
  ])('%s opens the section whatever the sheet states', (text, slug, section) => {
    expect(hits(text)).toEqual([{ slug, section, reasons: [] }]);
  });

  it('shows both providers when two are named', () => {
    expect(slugs('fedapay paydunya')).toEqual(['fedapay', 'paydunya']);
  });
});

describe('several words', () => {
  it('asks for a method in the country it is stated for', () => {
    const expected = providersWhere(({ coverage }) => coverage.some((entry) => entry.country === 'CM' && describesCollection(entry) && entry.methods.some((method) => method.brand === 'mtn-momo')));

    expect(slugs('cameroun mtn')).toEqual(expected);
  });

  it('reads the order and the small words of a sentence freely', () => {
    expect(slugs('quels services proposent un sandbox au Togo ?')).toEqual(slugs('togo sandbox'));
    expect(slugs('payer par carte au Bénin')).toEqual(slugs('bénin carte'));
  });

  it('narrows with each word and tells why', () => {
    expect(hits('flooz togo sandbox')[0]?.reasons).toEqual(['Togo', 'Moov Money', 'Sandbox sans validation']);
  });

  it('asks for every country named', () => {
    expect(slugs('togo bénin')).toEqual(slugs('togo').filter((slug) => slugs('bénin').includes(slug)));
  });

  it('opens the section asked for', () => {
    expect(hits('frais fedapay')).toMatchObject([{ slug: 'fedapay', section: 'fees' }]);
    expect(hits('sandbox')[0]?.section).toBe('integration');
  });

  it('keeps what it understood and lists the rest', () => {
    const result = search(index, 'togo xylophone');

    expect(result.query.ignored).toEqual(['xylophone']);
    expect(result.hits.length).toBe(hits('togo').length);
  });

  it('finds nothing for an empty text or unrelated words', () => {
    expect(hits('')).toEqual([]);
    expect(hits('xylophone')).toEqual([]);
  });
});
