import { describe, expect, it } from 'vitest';

import { checkDataset } from '../src/lib/check-dataset';
import type { RegisterFile } from '../src/lib/dataset-types';
import { dataset, paths, provider } from './fixtures/build';
import { LICENCE, OTHER_REGISTER_URL, REGISTER, REGISTER_URL, SOURCE } from './fixtures/records';

const REGISTER_SOURCE = { ...SOURCE, url: REGISTER_URL, kind: 'regulator_register' };

/** A later snapshot of the same regulator, covering payment institutions only, with another holder spelling. */
const UPDATE: RegisterFile = {
  file: 'data/registers/umoa-update.json',
  register: {
    ...REGISTER.register,
    source_url: OTHER_REGISTER_URL,
    entries: [
      { country: 'TG', type: 'payment_institution', number: 'EP.TG.001/2026', holder: 'Acme Togo SA', brand: null },
      { country: 'TG', type: 'payment_institution', number: 'EP.TG.002/2026', holder: 'Beta Pay', brand: null },
    ],
  },
};

function licenceIssues(licence: Record<string, unknown>, registers: RegisterFile[] = [REGISTER], url = REGISTER_URL): string[] {
  const record = provider({ sources: { register: { ...REGISTER_SOURCE, url } }, licences: [{ ...LICENCE, ...licence }] });

  return paths(checkDataset(dataset(record, registers)));
}

describe('licence against register snapshots', () => {
  it('passes a licence listed with the same number, country, type and holder', () => {
    expect(licenceIssues({})).toEqual([]);
    expect(licenceIssues({ holder: '  acme togo ' })).toEqual([]);
  });

  it('flags a number missing from the snapshot', () => {
    expect(licenceIssues({ number: 'EP.TG.999/2026' })).toContain('licences.0.number');
  });

  it('flags a wrong holder', () => {
    expect(licenceIssues({ holder: 'Acme Benin' })).toContain('licences.0.holder');
  });

  it('flags a wrong country', () => {
    const issues = licenceIssues({ country: 'CM' });

    expect(issues).toContain('licences.0.country');
  });

  it('flags a wrong type when the snapshot covers both types', () => {
    expect(licenceIssues({ type: 'e_money_institution' })).toContain('licences.0.type');
  });

  it('flags a licence whose source is not the snapshot', () => {
    expect(licenceIssues({}, [REGISTER], 'https://example.com/elsewhere')).toContain('licences.0.source');
  });

  it('only checks the licence types a snapshot covers', () => {
    expect(licenceIssues({ type: 'bank', number: 'B-1' })).toEqual([]);
  });

  it('does not match a number listed by another regulator', () => {
    const beacEntries = [{ ...REGISTER.register.entries[0]!, country: 'CM' }];
    const beac: RegisterFile = { file: 'data/registers/beac.json', register: { ...REGISTER.register, regulator: 'beac', entries: beacEntries } };
    const ownEntries = [REGISTER.register.entries[1]!, UPDATE.register.entries[1]!];
    const ownSnapshot: RegisterFile = { ...REGISTER, register: { ...REGISTER.register, entries: ownEntries } };

    expect(licenceIssues({}, [beac, ownSnapshot])).toContain('licences.0.number');
  });
});

describe('two snapshots of one regulator', () => {
  it('checks the holder against the snapshot the licence cites', () => {
    const registers = [REGISTER, UPDATE];

    expect(licenceIssues({ holder: 'Acme Togo SA' }, registers, OTHER_REGISTER_URL)).toEqual([]);
    expect(licenceIssues({ holder: 'Acme Togo SA' }, registers, REGISTER_URL)).toContain('licences.0.holder');
  });

  it('flags a citation of a snapshot that does not list the number', () => {
    const issues = licenceIssues({ number: 'EP.TG.002/2026', holder: 'Beta Pay' }, [REGISTER, UPDATE], REGISTER_URL);

    expect(issues).toEqual(['licences.0.source']);
  });
});
