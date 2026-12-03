import { describe, expect, it } from 'vitest';

import { parseMethodKey } from '../src/lib/offer-match';
import { loadSite } from '../src/lib/site-data';

const site = loadSite(process.cwd());

describe('brand kinds', () => {
  it('files every brand under one kind on all published sheets', () => {
    const kinds = new Map(site.reference.brands.map(({ id, kind }) => [id, kind === 'card_scheme' ? 'card' : kind]));
    const wrong = site.published.flatMap(({ slug, coverage, fees }) =>
      [...coverage.flatMap(({ methods }) => methods), ...fees.map(({ method }) => method)]
        .filter(({ brand, kind }) => brand !== undefined && kinds.get(brand) !== kind)
        .map(({ brand, kind }) => `${slug}: ${brand} as ${kind}`),
    );

    expect(wrong).toEqual([]);
  });

  it('keeps the addresses that named Wave as mobile money', () => {
    expect(parseMethodKey('mobile_money.wave')).toEqual({ kind: 'wallet', brand: 'wave' });
  });
});
