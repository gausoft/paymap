import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { PROVIDER_FR } from '../src/i18n/provider-fr';
import { registerName } from '../src/i18n/register-names';
import { registerRows } from '../src/lib/licence-registers';
import type { Lookups } from '../src/lib/site-types';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';

const LIST_URL = 'https://regulator.example/files/LISTE_DES_ETABLISSEMENTS_au_31_aout_2026.pdf';
const OTHER_URL = 'https://www.regulator.example/other-list.pdf';
const PAGE_URL = 'https://www.regulator.example/search';

const LOOKUPS: Lookups = {
  currencies: new Map(),
  brands: new Map(),
  regulators: new Map([['bceao', 'Central Bank of West African States (BCEAO)']]),
  regulatorCountries: new Map([['bceao', ['TG', 'BJ']]]),
  registers: new Map([[LIST_URL, { name: 'UMOA list of licensed payment institutions', asOf: '2026-08-31' }]]),
  unions: new Map([['TG', 'uemoa'], ['BJ', 'uemoa']]),
  marks: new Map(),
  roundMarks: new Set(),
  brandBadges: new Map(),
  methodBadges: new Map(),
};

const SOURCES = {
  list: { url: LIST_URL, kind: 'regulator_register', observed_at: '2026-12-07' },
  other: { url: OTHER_URL, kind: 'regulator_register', observed_at: '2026-12-07', note: 'Second list of the regulator: no line for the provider.' },
  page: { url: PAGE_URL, kind: 'regulator_register', observed_at: '2026-12-07' },
  second: { url: 'https://www.regulator.example/report.pdf', kind: 'regulator_register', observed_at: '2026-12-07', note: 'Supervision report 2025: list of institutions with no line for the provider.' },
};

function rows(absences: object[], strings = PROVIDER_EN): ReturnType<typeof registerRows> {
  return registerRows(providerSchema.parse(provider({ sources: SOURCES, not_found_in: absences })), LOOKUPS, strings);
}

const CHECKED = { regulator: 'bceao', checked_at: '2026-12-07' };

describe('registerRows', () => {
  it('gives each register consulted its own row, with the title of the list and never the name of its file', () => {
    const shown = rows([{ ...CHECKED, source: 'list' }, { ...CHECKED, source: 'other' }]);

    expect(shown.map((row) => row.title)).toEqual(['UMOA list of licensed payment institutions, as of 31 Aug 2026 (PDF)', 'Second list of the regulator (regulator.example (PDF))']);
    expect(shown.some((row) => /LISTE_DES|\.pdf/i.test(row.title.replace('(PDF)', '')))).toBe(false);
  });

  it('says the zone of the regulator, the check date and the address of the list', () => {
    const [row] = rows([{ ...CHECKED, source: 'list' }]);

    expect(row).toEqual({
      regulator: 'Central Bank of West African States (BCEAO)',
      title: 'UMOA list of licensed payment institutions, as of 31 Aug 2026 (PDF)',
      zone: { kind: 'union', name: 'WAEMU (UEMOA)' },
      checkedAt: '7 Dec 2026',
      url: LIST_URL,
    });
  });

  it('shows the countries a search named instead of the zone, each once', () => {
    const [row] = rows([{ ...CHECKED, country: 'TG', source: 'list' }, { ...CHECKED, country: 'BJ', source: 'list' }, { ...CHECKED, country: 'TG', source: 'list' }]);

    expect(row?.zone).toEqual({ kind: 'countries', codes: ['TG', 'BJ'] });
  });

  it('names a page that is no register snapshot by its host when its source says nothing more', () => {
    expect(rows([{ ...CHECKED, source: 'page' }])[0]?.title).toBe('regulator.example');
  });

  it('tells two pages of one host apart by what their sources say they are', () => {
    const titles = rows([{ ...CHECKED, source: 'other' }, { ...CHECKED, source: 'second' }]).map((row) => row.title);

    expect(new Set(titles).size).toBe(2);
    expect(titles.every((title) => !/\.pdf\)?$|^https?:/i.test(title.replace(' (PDF)', '')))).toBe(true);
  });

  it('writes the French register and regulator names with the regulator named in full', () => {
    const [row] = rows([{ ...CHECKED, source: 'list' }], PROVIDER_FR);

    expect(row?.regulator).toBe('Banque centrale des États de l’Afrique de l’Ouest (BCEAO)');
    expect(row?.title).toMatch(/^Liste de l’UMOA des établissements de paiement agréés, au 31 .+ 2026 \(PDF\)$/);
    expect(row?.zone).toEqual({ kind: 'union', name: 'UEMOA' });
    expect(row?.checkedAt).toMatch(/^7 déc/);
  });
});

describe('register names', () => {
  it('has a French title for every register snapshot of the repository', () => {
    const titles = readdirSync('data/registers').map((file) => (JSON.parse(readFileSync(`data/registers/${file}`, 'utf8')) as { register: string }).register);

    expect(titles.filter((title) => registerName('fr', title) === title)).toEqual([]);
  });
});
