import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import { loadDataset } from '../src/lib/load-dataset';

const root = fileURLToPath(new URL('..', import.meta.url));

/** ISO 3166-1 alpha-2 codes of the 54 sovereign states of Africa. */
const AFRICA = [
  'AO', 'BF', 'BI', 'BJ', 'BW', 'CD', 'CF', 'CG', 'CI', 'CM', 'CV', 'DJ', 'DZ', 'EG', 'ER', 'ET', 'GA', 'GH',
  'GM', 'GN', 'GQ', 'GW', 'KE', 'KM', 'LR', 'LS', 'LY', 'MA', 'MG', 'ML', 'MR', 'MU', 'MW', 'MZ', 'NA', 'NE',
  'NG', 'RW', 'SC', 'SD', 'SL', 'SN', 'SO', 'SS', 'ST', 'SZ', 'TD', 'TG', 'TN', 'TZ', 'UG', 'ZA', 'ZM', 'ZW',
];

describe('repository data', () => {
  it('parses every file and passes every cross-file check', () => {
    const { dataset, issues } = loadDataset(root);

    expect([...issues, ...checkDataset(dataset)]).toEqual([]);
  });

  it('covers exactly the 54 countries of Africa, once each', () => {
    const { dataset } = loadDataset(root);
    const codes = dataset.countries.map((country) => country.code);

    expect(AFRICA).toHaveLength(54);
    expect([...codes].sort()).toEqual(AFRICA);
  });
});
