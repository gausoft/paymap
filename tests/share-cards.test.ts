import { describe, expect, it } from 'vitest';

import { countryPageCodes, countryPath } from '../src/lib/country-page';
import { renderShareCard } from '../src/lib/share-card-image';
import { DETAIL_MAX, SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH, shareCardPages, shareImagePath } from '../src/lib/share-cards';
import { loadSite } from '../src/lib/site-data';
import { breadcrumbData, websiteData } from '../src/lib/structured-data';

const site = loadSite(process.cwd());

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

describe('renderShareCard', () => {
  it('draws a PNG at the size social networks expect', async () => {
    const [page] = shareCardPages(site);
    const png = await renderShareCard(page!.card, 'public');
    const view = new DataView(png.buffer);

    expect([...png.slice(1, 4)].map((code) => String.fromCharCode(code)).join('')).toBe('PNG');
    expect([view.getUint32(16), view.getUint32(20)]).toEqual([SHARE_CARD_WIDTH, SHARE_CARD_HEIGHT]);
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
