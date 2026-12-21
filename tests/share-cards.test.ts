import { existsSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { countryPageCodes, countryPath } from '../src/lib/country-page';
import { readLogo } from '../src/lib/logo-image';
import { flagPath } from '../src/lib/share-card-kit';
import type { ShareCard } from '../src/lib/share-card-types';
import { renderShareCard } from '../src/lib/share-card-image';
import { DETAIL_MAX, SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH, shareCardPages, shareImagePath } from '../src/lib/share-cards';
import { loadSite } from '../src/lib/site-data';
import { breadcrumbData, websiteData } from '../src/lib/structured-data';

const site = loadSite(process.cwd());

/** Time to read every logo once, in milliseconds: well above what an idle machine needs. */
const READ_ALL_LOGOS = 30_000;

describe('shareCardPages', () => {
  it('draws one image per indexed page except the homes, in every language', () => {
    const paths = shareCardPages(site).map((page) => page.path);
    const expected = ['en', 'fr'].flatMap((locale) => [`${locale}/providers`, `${locale}/countries`, `${locale}/glossary`, `${locale}/privacy`, ...countryPageCodes(site.published).map((code) => `${locale}${countryPath(code)}`), ...site.published.map((provider) => `${locale}/providers/${provider.slug}`)]);

    expect(paths).toEqual(expected);
  });

  it('keeps every detail line short enough for the image', () => {
    for (const { card } of shareCardPages(site)) {
      expect(card.detail.length).toBeLessThanOrEqual(DETAIL_MAX + 1);
      expect(card.title).not.toBe('');
    }
  });

  it('shows the provider logo when one is published', () => {
    const withLogo = site.published.filter((provider) => site.lookups.marks.has(provider.slug)).map((provider) => provider.slug);
    const cards = shareCardPages(site).filter((page) => withLogo.some((slug) => page.path.endsWith(`/providers/${slug}`)));

    expect(cards.every((page) => page.card.logo !== undefined)).toBe(true);
  });
});

describe('provider profile', () => {
  const profiles = shareCardPages(site).filter((page) => /^en\/providers\/.+/.test(page.path)).map((page) => ({ path: page.path, profile: page.card.profile! }));

  it('gives every provider sheet a profile built from its coverage', () => {
    for (const provider of site.published) {
      const entry = profiles.find((item) => item.path === `en/providers/${provider.slug}`);
      const codes = [...new Set(provider.coverage.map((coverage) => coverage.country))];

      expect(entry?.profile.countries.codes).toEqual(codes);
      expect(entry?.profile.families.length).toBeGreaterThan(0);
    }
  });

  it('leaves out what the sheet does not state, and never counts the provider as its own method', () => {
    const wave = profiles.find((item) => item.path === 'en/providers/wave')!.profile;
    const kkiapay = profiles.find((item) => item.path === 'en/providers/kkiapay')!.profile;

    expect(wave.methods.total).toBe(0);
    expect(kkiapay.abilities).toEqual(['Collect', 'Send']);
    expect(kkiapay.methods.logos.length).toBeLessThanOrEqual(kkiapay.methods.total);
  });

  it('has a local round flag for every country of the directory', () => {
    for (const code of site.scope) {
      expect(existsSync(flagPath('.', code)), code).toBe(true);
    }
  });
});

describe('renderShareCard', () => {
  it('draws a PNG at the size social networks expect', async () => {
    const [page] = shareCardPages(site);
    const png = await renderShareCard(page!.card, '.');
    const view = new DataView(png.buffer);

    expect([...png.slice(1, 4)].map((code) => String.fromCharCode(code)).join('')).toBe('PNG');
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT]);
  });
});

describe('renderShareCard of a provider', () => {
  it('draws the richest and the poorest sheets within a modest weight', async () => {
    const pawapay = shareCardPages(site).find((page) => page.path === 'fr/providers/pawapay')!;
    const { logo: _logo, ...withoutLogo } = pawapay.card;
    const bare: ShareCard = { ...withoutLogo, title: 'A very long provider name that goes on and on', profile: { ...pawapay.card.profile!, abilities: [], countries: { codes: [], names: [], label: '' }, methods: { logos: [], total: 0, label: '' } } };

    for (const card of [pawapay.card, bare]) {
      const png = await renderShareCard(card, '.');

      expect(png.length).toBeGreaterThan(5_000);
      expect(png.length).toBeLessThan(120_000);
    }
  });
});

describe('shareImagePath', () => {
  it('maps a page to its image', () => {
    expect(shareImagePath('/en')).toBe('/og/en.png');
    expect(shareImagePath('/fr/providers/wave')).toBe('/og/fr/providers/wave.png');
    expect(shareImagePath('/fr/providers/')).toBe('/og/fr/providers.png');
  });
});

describe('structured data', () => {
  it('numbers breadcrumb steps from one', () => {
    const data = breadcrumbData([{ name: 'Home', url: 'https://paymap.africa/en' }, { name: 'All providers', url: 'https://paymap.africa/en/providers' }]);

    expect(data['itemListElement']).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://paymap.africa/en' },
      { '@type': 'ListItem', position: 2, name: 'All providers', item: 'https://paymap.africa/en/providers' },
    ]);
  });

  it('names the site on its home page', () => {
    expect(websiteData('fr', 'https://paymap.africa/fr', 'x')).toMatchObject({ '@type': 'WebSite', name: 'Paymap', url: 'https://paymap.africa/fr', inLanguage: 'fr' });
  });
});

describe('logos of a share card', () => {
  const logo = (name: string) => readLogo(`public/logos/${name}`);

  it('lets a logo that covers its square fill the tile, in its own colour', () => {
    expect(logo('pawapay-mark.svg').ground).toMatch(/^rgb/);
    expect(logo('kkiapay-mark.png').ground).toBeNull();
  });

  it('finds something to draw in every logo a card shows', () => {
    const files = shareCardPages(site).flatMap(({ card }) => [card.logo, ...(card.profile?.methods.logos.map(({ src }) => src) ?? [])]).filter((src) => src !== undefined);

    expect(files.length).toBeGreaterThan(100);
    expect(() => files.forEach((src) => readLogo(`public${src}`))).not.toThrow();
  }, READ_ALL_LOGOS);
});
