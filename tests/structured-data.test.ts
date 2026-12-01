import { describe, expect, it } from 'vitest';

import { loadSite } from '../src/lib/site-data';
import { lastmodByUrl, recordDate } from '../src/lib/sitemap-lastmod';
import { itemListData, organizationData, providerData, websiteData } from '../src/lib/structured-data';

const SITE = 'https://paymap.africa';

/** Walks a JSON-LD value and fails on any empty string, null or undefined. */
function emptyPaths(value: unknown, path = ''): string[] {
  if (value === null || value === undefined || value === '') {
    return [path];
  }

  if (typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => emptyPaths(child, `${path}/${key}`));
  }

  return [];
}

describe('organizationData', () => {
  it('describes Paymap with an absolute logo and nothing invented', () => {
    const data = organizationData();

    expect(data).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Organization',
      '@id': `${SITE}/#organization`,
      name: 'Paymap',
      url: SITE,
      logo: `${SITE}/apple-touch-icon.png`,
    });
    expect(emptyPaths(data)).toEqual([]);
  });

  it('is the publisher of the website, by identifier', () => {
    const website = websiteData('en', `${SITE}/en`, 'x');

    expect(website['publisher']).toEqual({ '@id': organizationData()['@id'] });
  });
});

describe('providerData', () => {
  it('states the provider with its own website and the sheet as identifier', () => {
    const data = providerData({ name: 'Wave', website: 'https://wave.com', description: 'A summary.', logo: `${SITE}/logos/wave.png` }, `${SITE}/en/providers/wave`);

    expect(data).toMatchObject({ '@type': 'Organization', '@id': `${SITE}/en/providers/wave#provider`, name: 'Wave', url: 'https://wave.com', description: 'A summary.', logo: `${SITE}/logos/wave.png` });
    expect(emptyPaths(data)).toEqual([]);
  });

  it('leaves out the description and logo when the record has none', () => {
    const data = providerData({ name: 'Wave', website: 'https://wave.com', description: undefined, logo: undefined }, `${SITE}/en/providers/wave`);

    expect(Object.keys(data).sort()).toEqual(['@context', '@id', '@type', 'name', 'url']);
  });
});

describe('itemListData', () => {
  it('numbers the entries from 1 with absolute addresses', () => {
    const data = itemListData([
      { name: 'A', url: `${SITE}/en/providers/a` },
      { name: 'B', url: `${SITE}/en/providers/b` },
    ]);

    expect(data).toMatchObject({ '@type': 'ItemList', numberOfItems: 2 });
    expect(data['itemListElement']).toEqual([
      { '@type': 'ListItem', position: 1, name: 'A', url: `${SITE}/en/providers/a` },
      { '@type': 'ListItem', position: 2, name: 'B', url: `${SITE}/en/providers/b` },
    ]);
    expect(emptyPaths(data)).toEqual([]);
  });
});

describe('sitemap lastmod', () => {
  const { published } = loadSite(process.cwd());
  const dates = lastmodByUrl(SITE, ['en', 'fr'], published);

  it('dates each provider sheet from its own record', () => {
    for (const provider of published) {
      expect(dates.get(`${SITE}/en/providers/${provider.slug}`)).toBe(recordDate(provider));
      expect(dates.get(`${SITE}/fr/providers/${provider.slug}`)).toBe(recordDate(provider));
    }
  });

  it('dates the list pages with the latest record date and never the bare address', () => {
    const latest = published.map(recordDate).sort().at(-1);

    expect(dates.get(`${SITE}/en/providers`)).toBe(latest);
    expect(dates.get(`${SITE}/fr/countries`)).toBe(latest);
    expect(dates.has(`${SITE}/`)).toBe(false);
  });

  it('leaves a record without any date undated instead of failing', () => {
    const undated = { ...published[0]!, verified_at: undefined, sources: {} };

    expect(recordDate(undated)).toBe('');
    expect(lastmodByUrl(SITE, ['en'], [undated]).size).toBe(0);
  });

  it('only holds ISO dates', () => {
    for (const date of dates.values()) {
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
});
