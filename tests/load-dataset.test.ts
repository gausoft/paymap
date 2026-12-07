import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, describe, expect, it } from 'vitest';

import { loadDataset } from '../src/lib/load-dataset';
import { REFERENCE_DATA } from './fixtures/records';

const roots: string[] = [];

/** A throwaway repository root holding the given files. */
function repository(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'paymap-'));
  roots.push(root);

  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), content);
  }

  return root;
}

const REFERENCE_FILES = {
  'data/reference/countries.json': JSON.stringify(REFERENCE_DATA.countries),
  'data/reference/places.json': JSON.stringify(REFERENCE_DATA.places),
  'data/reference/currencies.json': JSON.stringify(REFERENCE_DATA.currencies),
  'data/reference/brands.json': JSON.stringify(REFERENCE_DATA.brands),
  'data/reference/regulators.json': JSON.stringify(REFERENCE_DATA.regulators),
  'data/reference/logos.json': '[]',
  'data/reference/brand-logos.json': '[]',
  'data/reference/method-logos.json': '[]',
};

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true, force: true });
  }
});

describe('loadDataset', () => {
  it('reports malformed JSON as an issue instead of throwing', () => {
    const root = repository({ ...REFERENCE_FILES, 'data/providers/broken.json': '{ "slug": ' });
    const { issues } = loadDataset(root);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({ file: 'data/providers/broken.json', path: '' });
    expect(issues[0]?.message).toMatch(/^Cannot read file/);
  });

  it('reports a missing providers directory', () => {
    const { issues } = loadDataset(repository(REFERENCE_FILES));

    expect(issues).toEqual([{ file: 'data/providers', path: '', message: 'Directory is missing' }]);
  });

  it('reports a missing reference file', () => {
    const { 'data/reference/currencies.json': _missing, ...rest } = REFERENCE_FILES;
    const { dataset, issues } = loadDataset(repository({ ...rest, 'data/providers/.keep': '' }));

    expect(issues.map((issue) => issue.file)).toEqual(['data/reference/currencies.json']);
    expect(dataset.currencies).toEqual([]);
  });

  it('reports a logo whose file is missing from public/', () => {
    const logo = { provider: 'acme-pay', variant: 'mark', file: 'logos/acme-pay-mark.svg', url: 'https://acme.example/icon.svg', observed_at: '2026-11-19' };
    const files = { ...REFERENCE_FILES, 'data/providers/.keep': '', 'data/reference/logos.json': JSON.stringify([logo, { ...logo, variant: 'wordmark', file: 'logos/acme-pay-wordmark.png' }]) };
    const root = repository({ ...files, 'public/logos/acme-pay-mark.svg': '<svg/>' });

    expect(loadDataset(root).issues).toEqual([
      { file: 'data/reference/logos.json', path: '1.file', message: 'File "public/logos/acme-pay-wordmark.png" is missing' },
    ]);
  });

  it('reports a logo file that has no entry', () => {
    const root = repository({ ...REFERENCE_FILES, 'data/providers/.keep': '', 'public/logos/stray-mark.png': 'x' });

    expect(loadDataset(root).issues).toEqual([
      { file: 'data/reference/logos.json', path: '', message: 'File "public/logos/stray-mark.png" has no entry' },
    ]);
  });

  it('checks brand logo files in their own folder, apart from provider logos', () => {
    const root = repository({ ...REFERENCE_FILES, 'data/providers/.keep': '', 'public/logos/brands/stray-mark.png': 'x' });

    expect(loadDataset(root).issues).toEqual([
      { file: 'data/reference/brand-logos.json', path: '', message: 'File "public/logos/brands/stray-mark.png" has no entry' },
    ]);
  });

  it('reports a malformed register file', () => {
    const root = repository({ ...REFERENCE_FILES, 'data/providers/.keep': '', 'data/registers/bad.json': '[' });

    expect(loadDataset(root).issues.map((issue) => issue.file)).toEqual(['data/registers/bad.json']);
  });
  describe('a provider sheet written as a folder', () => {
    const SHEET = { slug: 'acme-pay', name: 'Acme Pay', status: 'draft', families: ['aggregator'], website: 'https://acme.example' };
    const folder = (files: Record<string, unknown>): string =>
      repository({
        ...REFERENCE_FILES,
        ...Object.fromEntries(Object.entries(files).map(([name, content]) => [`data/providers/acme-pay/${name}`, JSON.stringify(content)])),
      });

    it('puts the parts back together as one sheet', () => {
      const root = folder({ 'sheet.json': SHEET, 'sources.json': {} });
      const { dataset, issues } = loadDataset(root);

      expect(issues).toEqual([]);
      expect(dataset.providers.map(({ file, provider }) => [file, provider.slug])).toEqual([['data/providers/acme-pay', 'acme-pay']]);
    });

    it('accepts a translation file and does not read it as part of the sheet', () => {
      const { dataset, issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fr.json': { Hello: 'Bonjour' } }));

      expect(issues).toEqual([]);
      expect(dataset.providers).toHaveLength(1);
    });

    it('reports a translation that is not a non-empty string', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fr.json': { Hello: '' } }));

      expect(issues).toEqual([{ file: 'data/providers/acme-pay/fr.json', path: 'Hello', message: 'The French text must be a non-empty string' }]);
    });

    it('puts the fee files of the fees folder, one per country, back into the sheet', () => {
      const row = (country: string): object => ({ country, method: { kind: 'card' }, direction: 'collection', percent: 1, payer: 'merchant', source: 'pricing' });
      const { dataset } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/SN.json': [row('SN')], 'fees/CI.json': [row('CI')] }));

      expect(dataset.providers[0]?.provider.fees.map((fee) => fee.country)).toEqual(['CI', 'SN']);
    });

    it('reports fees written both in fees.json and in the fees folder', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees.json': [], 'fees/CI.json': [] }));

      expect(issues.map((issue) => issue.message)).toContain('The fees are written twice: in "fees.json" and in the "fees" folder');
    });

    it('reports a file of the fees folder that is not named after a country', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/ivory-coast.json': [] }));

      expect(issues.map((issue) => issue.file)).toEqual(['data/providers/acme-pay/fees/ivory-coast.json']);
    });

    it('reports a missing sheet.json', () => {
      expect(loadDataset(folder({ 'sources.json': {} })).issues).toEqual([{ file: 'data/providers/acme-pay', path: '', message: 'Missing "sheet.json"' }]);
    });

    it('reports a file the folder may not hold', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'notes.json': {} }));

      expect(issues).toHaveLength(1);
      expect(issues[0]).toMatchObject({ file: 'data/providers/acme-pay/notes.json', path: '' });
    });

    it('reports a key written in the wrong file', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': { ...SHEET, fees: [] } }));

      expect(issues).toHaveLength(1);
      expect(issues[0]).toMatchObject({ file: 'data/providers/acme-pay/sheet.json', path: 'fees' });
    });

    it('reports a schema error against the folder, with the path of the key', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': { ...SHEET, status: 'wrong' } }));

      expect(issues[0]).toMatchObject({ file: 'data/providers/acme-pay', path: 'status' });
    });
  });
});
