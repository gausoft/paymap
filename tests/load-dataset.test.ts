import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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

    it('reports the old global fr.json as an unknown file', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fr.json': { Hello: 'Bonjour' } }));

      expect(issues.map((issue) => issue.file)).toEqual(['data/providers/acme-pay/fr.json']);
      expect(issues[0]?.message).toMatch(/^Unknown file/);
    });

    describe('with texts written in several languages', () => {
      const DIR = 'data/providers/acme-pay';
      const VERIFIED = { ...SHEET, status: 'verified', verified_at: '2026-12-09' };
      const ROW = { destination: 'bank_account', min: 1, max: 1, unit: 'business_days', source: 'pricing' };
      const FEE = { country: 'CI', method: { kind: 'card' }, direction: 'collection', percent: 1, payer: 'merchant', source: 'pricing' };
      const text = (en: string, fr: string): object => ({ en, fr });
      /** The problems of the texts: those not reported against the whole folder (schema errors are). */
      const issuesOf = (files: Record<string, unknown>): { file: string; path: string; message: string }[] =>
        loadDataset(folder(files)).issues.filter((issue) => issue.file !== DIR);

      it('gives the dataset the English text', () => {
        const files = {
          'sheet.json': { ...VERIFIED, summary: text('Acme collects payments.', 'Acme encaisse des paiements.') },
          'sources.json': {},
          'settlements.json': [{ ...ROW, note: text('Paid the next day', 'Payé le lendemain') }, ROW],
          'fees/ci.json': [{ ...FEE, note: text('Waived under 500', 'Levé sous 500') }],
          'profile.json': { onboarding: { documents: { value: [text('Passport', 'Passeport'), text('Utility bill', 'Facture')], source: 'pricing' } } },
        };
        const { dataset, issues } = loadDataset(folder(files));
        const provider = dataset.providers[0]?.provider;

        expect(issues).toEqual([]);
        expect(provider?.summary).toBe('Acme collects payments.');
        expect(provider?.settlements.map((delay) => delay.note)).toEqual(['Paid the next day', undefined]);
        expect(provider?.fees[0]?.note).toBe('Waived under 500');
        expect(provider?.onboarding.documents?.value).toEqual(['Passport', 'Utility bill']);
      });

      it('refuses a plain text in a verified sheet, with the file and the path', () => {
        const issues = issuesOf({ 'sheet.json': { ...VERIFIED, summary: 'Acme collects payments.' }, 'sources.json': {}, 'fees/ci.json': [FEE, { ...FEE, plan: 'Standard' }] });

        expect(issues.map((issue) => [issue.file, issue.path])).toEqual([[`${DIR}/sheet.json`, 'summary'], [`${DIR}/fees/ci.json`, '1.plan']]);
        expect(issues[0]?.message).toContain('{ "en": "...", "fr": "..." }');
      });

      it('lets a draft write an object with the English text only, but not without it', () => {
        const draft = (note: object): { file: string; path: string; message: string }[] =>
          issuesOf({ 'sheet.json': SHEET, 'sources.json': {}, 'settlements.json': [{ ...ROW, note }] });

        expect(draft({ en: 'Paid at once' })).toEqual([]);
        expect(draft({ fr: 'Payé tout de suite' })).toEqual([{ file: `${DIR}/settlements.json`, path: '0.note', message: 'Missing the "en" text' }]);
      });

      it('requires the French text of a verified sheet, and only there', () => {
        const verified = issuesOf({ 'sheet.json': VERIFIED, 'sources.json': {}, 'settlements.json': [{ ...ROW, note: { en: 'Paid at once' } }] });

        expect(verified).toEqual([{ file: `${DIR}/settlements.json`, path: '0.note', message: 'Missing the "fr" text' }]);
      });

      it('refuses a verified sheet written as one file', () => {
        const root = repository({ ...REFERENCE_FILES, 'data/providers/acme-pay.json': JSON.stringify({ ...VERIFIED, sources: {} }) });
        const { dataset, issues } = loadDataset(root);

        expect(issues).toEqual([
          { file: 'data/providers/acme-pay.json', path: 'status', message: 'A verified sheet must be a folder (data/providers/<slug>/): its texts are checked in each language there' },
        ]);
        expect(dataset.providers).toEqual([]);
      });

      it('accepts the fee row written as an example in CONTRIBUTING.md', () => {
        const guide = readFileSync(new URL('../CONTRIBUTING.md', import.meta.url), 'utf8');
        const example = /A fee row of `fees\/ci\.json`:\s+```json\n([\s\S]*?)\n```/.exec(guide)?.[1];
        const { dataset, issues } = loadDataset(folder({ 'sheet.json': VERIFIED, 'sources.json': {}, 'fees/ci.json': [JSON.parse(example ?? 'null')] }));

        expect(example).toBeDefined();
        expect(issues).toEqual([]);
        expect(dataset.providers[0]?.provider.fees[0]?.note).toBe("Listed as 'Mobile money'. The page states the rate without taxes.");
      });

      it('lets a draft keep a plain text', () => {
        const { dataset, issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'settlements.json': [{ ...ROW, note: 'Paid at once' }] }));

        expect(issues).toEqual([]);
        expect(dataset.providers[0]?.provider.settlements[0]?.note).toBe('Paid at once');
      });

      it('refuses a text without its French version, or without its English one', () => {
        const issues = issuesOf({
          'sheet.json': { ...VERIFIED, summary: { en: 'Acme collects payments.' } },
          'sources.json': {},
          'settlements.json': [{ ...ROW, note: { fr: 'Payé le lendemain' } }],
        });

        expect(issues).toEqual([
          { file: `${DIR}/settlements.json`, path: '0.note', message: 'Missing the "en" text' },
          { file: `${DIR}/sheet.json`, path: 'summary', message: 'Missing the "fr" text' },
        ]);
      });

      it('refuses a language the loader does not know, and a text that is empty or not a string', () => {
        const issues = issuesOf({
          'sheet.json': { ...VERIFIED, summary: { en: 'Acme', fr: 'Acme', de: 'Acme' } },
          'sources.json': {},
          'settlements.json': [{ ...ROW, note: { en: ' ', fr: 3 } }],
        });

        expect(issues.map((issue) => issue.message)).toEqual([
          'The "en" text must be a non-empty string',
          'The "fr" text must be a non-empty string',
          'Unknown language "de": a text holds only en, fr',
        ]);
      });

      it('does not read a language from inherited properties', () => {
        const issues = issuesOf({ 'sheet.json': { ...VERIFIED, summary: JSON.parse('{"constructor":"x"}') }, 'sources.json': {} });

        expect(issues.map((issue) => issue.message)).toEqual(['Unknown language "constructor": a text holds only en, fr', 'Missing the "en" text', 'Missing the "fr" text']);
      });

      it('checks the texts of every file of the folder, fee files included', () => {
        const issues = issuesOf({ 'sheet.json': VERIFIED, 'sources.json': {}, 'fees/ci.json': [{ ...FEE, note: { en: 'Only English' } }], 'fees/sn.json': [{ ...FEE, country: 'SN', note: 'Plain' }] });

        expect(issues.map((issue) => [issue.file, issue.path])).toEqual([[`${DIR}/fees/ci.json`, '0.note'], [`${DIR}/fees/sn.json`, '0.note']]);
      });
    });

    it('puts the fee files of the fees folder, one per country, back into the sheet', () => {
      const row = (country: string): object => ({ country, method: { kind: 'card' }, direction: 'collection', percent: 1, payer: 'merchant', source: 'pricing' });
      const { dataset } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/sn.json': [row('SN')], 'fees/ci.json': [row('CI')] }));

      expect(dataset.providers[0]?.provider.fees.map((fee) => fee.country)).toEqual(['CI', 'SN']);
    });

    it('reports fees written both in fees.json and in the fees folder', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees.json': [], 'fees/ci.json': [] }));

      expect(issues.map((issue) => issue.message)).toContain('The fees are written twice: in "fees.json" and in the "fees" folder');
    });

    it('reports a fee file written with capital letters', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/CI.json': [] }));

      expect(issues.map((issue) => [issue.file, issue.path])).toEqual([['data/providers/acme-pay/fees/CI.json', '']]);
    });

    it.each(['CI.json', 'Ci.json'])('reports a fee file named %s, with capital letters', (name) => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, [`fees/${name}`]: [] }));

      expect(issues.map((issue) => [issue.file, issue.path])).toEqual([[`data/providers/acme-pay/fees/${name}`, '']]);
    });

    it('reports a capitalised fee file beside a lowercase one (a file system that ignores case cannot hold both with the same letters)', () => {
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/ci.json': [], 'fees/SN.json': [] }));

      expect(issues.map((issue) => issue.file)).toEqual(['data/providers/acme-pay/fees/SN.json']);
    });

    it('reports a row of another country than the one the file is named after', () => {
      const row = { country: 'SN', method: { kind: 'card' }, direction: 'collection', percent: 1, payer: 'merchant', source: 'pricing' };
      const { issues } = loadDataset(folder({ 'sheet.json': SHEET, 'sources.json': {}, 'fees/ci.json': [row] }));

      expect(issues).toEqual([{ file: 'data/providers/acme-pay/fees/ci.json', path: '0.country', message: 'The file is for CI, the row says SN' }]);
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
