import { describe, expect, it } from 'vitest';

import { coverageCsv, openData } from '../src/lib/open-data';
import { loadSite } from '../src/lib/site-data';

const SITE = new URL('https://paymap.africa');

describe('openData', () => {
  const { published } = loadSite(process.cwd());
  const data = openData(SITE, published);

  it('holds the verified records only, each with its sheet in both languages', () => {
    expect(data.providers).toHaveLength(published.length);
    expect(data.providers.every((provider) => provider.status === 'verified')).toBe(true);
    expect(data.providers[0]!.sheets['fr']).toBe(`https://paymap.africa/fr/providers/${data.providers[0]!.slug}`);
  });

  it('states its licence and how to credit it', () => {
    expect(data.license).toBe('https://creativecommons.org/licenses/by-sa/4.0/');
    expect(data.attribution).toBe('Paymap, https://paymap.africa/');
  });
});

describe('coverageCsv', () => {
  const { published } = loadSite(process.cwd());
  const provider = published[0]!;

  it('writes one line per coverage entry, with its source', () => {
    const lines = coverageCsv(SITE, [provider]).trimEnd().split('\r\n');

    expect(lines).toHaveLength(provider.coverage.length + 1);
    expect(lines[1]).toContain(`https://paymap.africa/en/providers/${provider.slug}`);
  });

  it('leaves an unstated fact empty and quotes a value holding a comma', () => {
    const entry = { ...provider.coverage[0]!, collection: undefined, payout: undefined };
    const line = coverageCsv(SITE, [{ ...provider, name: 'Acme, "Pay"', coverage: [entry] }]).split('\r\n')[1]!;

    expect(line).toContain(`"Acme, ""Pay""",${entry.country},,,`);
  });

  it('keeps the limit a source states, and starts with a byte order mark', () => {
    const entry = { ...provider.coverage[0]!, note: 'Collection only' };
    const csv = coverageCsv(SITE, [{ ...provider, coverage: [entry] }]);

    expect(csv.startsWith('\uFEFFprovider_slug')).toBe(true);
    expect(csv).toContain(',Collection only,');
  });

  it('never writes a cell a spreadsheet would run as a formula', () => {
    for (const name of ['=1+1', '+1', '-1', '@sum', '\tx']) {
      const line = coverageCsv(SITE, [{ ...provider, name }]).split('\r\n')[1]!;

      expect(line.split(',')[1]).toBe(`'${name}`);
    }
  });
});
