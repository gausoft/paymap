/** Where a key of a provider sheet is written when the sheet is a folder. */
export type PartLayout =
  /** The file holds the value of this one key. */
  | { kind: 'value'; key: string }
  /** The file is an object holding several keys of the sheet, only the listed ones. */
  | { kind: 'keys'; keys: readonly string[] }
  /** French versions of the sheet's English texts: not part of the sheet, read by the site's translations. */
  | { kind: 'translations' };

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
  'fr.json': { kind: 'translations' },
};

export const SHEET_PART = 'sheet.json';

/** A sheet with many fee rows may write them as one file per country in this folder, instead of `fees.json`. */
export const FEES_DIR = 'fees';

/** A file of the fees folder: the two capital letters of the country. */
export const FEES_PART_FILE = /^[A-Z]{2}\.json$/;
