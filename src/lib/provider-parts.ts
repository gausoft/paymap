/** Where a key of a provider sheet is written when the sheet is a folder. */
export type PartLayout =
  /** The file holds the value of this one key. */
  | { kind: 'value'; key: string }
  /** The file is an object holding several keys of the sheet, only the listed ones. */
  | { kind: 'keys'; keys: readonly string[] };

/** The files a provider folder may hold, by name. `sheet.json` is required. */
export const PROVIDER_PARTS: Readonly<Record<string, PartLayout>> = {
  'sheet.json': {
    kind: 'keys',
    keys: ['slug', 'name', 'short_name', 'status', 'verified_at', 'families', 'website', 'headquarters', 'summary', 'notice'],
  },
  'sources.json': { kind: 'value', key: 'sources' },
  'coverage.json': { kind: 'value', key: 'coverage' },
  'fees.json': { kind: 'value', key: 'fees' },
  'settlements.json': { kind: 'value', key: 'settlements' },
  'profile.json': { kind: 'keys', keys: ['integration', 'onboarding', 'operations', 'capabilities'] },
  'licences.json': { kind: 'keys', keys: ['licences', 'not_found_in'] },
};

export const SHEET_PART = 'sheet.json';

/** A sheet with many fee rows may write them as one file per country in this folder, instead of `fees.json`. */
export const FEES_DIR = 'fees';

/** A file of the fees folder: the two lowercase letters of the country (`ci.json`, `sn.json`). */
export const FEES_PART_FILE = /^[a-z]{2}\.json$/;

/** The fee files hold the value of the `fees` key, like `fees.json`. */
export const FEES_LAYOUT: PartLayout = { kind: 'value', key: 'fees' };

/** The layout of a data file of a provider folder, from its path under `data/providers/<slug>/`: `sheet.json` or `fees/ci.json`. */
export function layoutOfPath(pathInFolder: string): PartLayout | undefined {
  const [first, second] = pathInFolder.split('/');

  return second !== undefined && first === FEES_DIR ? FEES_LAYOUT : PROVIDER_PARTS[first ?? ''];
}

/** A part of a sheet as the object `replaceTexts` walks: a one-key object for a `value` file, the file itself for a `keys` file. */
export function wrapPart(layout: PartLayout, content: unknown): Record<string, unknown> | undefined {
  if (layout.kind === 'value') {
    return { [layout.key]: content };
  }

  return typeof content === 'object' && content !== null && !Array.isArray(content) ? (content as Record<string, unknown>) : undefined;
}

/** A path inside a wrapped part, as written inside the file: `fees.0.note` is `0.note` in a `value` file. */
export function pathInFile(layout: PartLayout, path: string): string {
  if (layout.kind !== 'value') {
    return path;
  }

  return path === layout.key ? '' : path.startsWith(`${layout.key}.`) ? path.slice(layout.key.length + 1) : path;
}
