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
  'data/reference/currencies.json': JSON.stringify(REFERENCE_DATA.currencies),
  'data/reference/brands.json': JSON.stringify(REFERENCE_DATA.brands),
  'data/reference/regulators.json': JSON.stringify(REFERENCE_DATA.regulators),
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

  it('reports a malformed register file', () => {
    const root = repository({ ...REFERENCE_FILES, 'data/providers/.keep': '', 'data/registers/bad.json': '[' });

    expect(loadDataset(root).issues.map((issue) => issue.file)).toEqual(['data/registers/bad.json']);
  });
});
