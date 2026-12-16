import type { Dataset, RegisterFile } from '../../src/lib/dataset-types';

export const SOURCE = { url: 'https://example.com/evidence', kind: 'official_page', observed_at: '2026-10-20' };

export const REGISTER_URL = 'https://example.com/register.pdf';

export const OTHER_REGISTER_URL = 'https://example.com/register-update.pdf';

export const FEE = {
  country: 'TG',
  method: { kind: 'mobile_money', brand: 'mtn-momo' },
  direction: 'collection',
  percent: 1.8,
  source: 'evidence',
};

export const LICENCE = {
  country: 'TG',
  regulator: 'bceao',
  type: 'payment_institution',
  number: 'EP.TG.001/2026',
  holder: 'Acme Togo',
  source: 'register',
};

/** One example of each claim type, all pointing to the source key `evidence`. */
export const CLAIMS: Array<{ name: string; overrides: Record<string, unknown> }> = [
  {
    name: 'coverage',
    overrides: { coverage: [{ country: 'TG', methods: [{ kind: 'mobile_money', brand: 'orange-money' }], currencies: ['XOF'], source: 'evidence' }] },
  },
  { name: 'capability', overrides: { capabilities: [{ kind: 'refund', source: 'evidence' }] } },
  { name: 'licence', overrides: { licences: [{ ...LICENCE, number: undefined, source: 'evidence' }] } },
  {
    name: 'not_found_in',
    overrides: { not_found_in: [{ regulator: 'bceao', country: 'TG', checked_at: '2026-10-20', source: 'evidence' }] },
  },
  {
    name: 'incident',
    overrides: {
      incidents: [{ date: '2026-07-14', type: 'outage', countries: ['TG'], summary: 'Outage', source: 'evidence' }],
    },
  },
  { name: 'fee', overrides: { fees: [FEE] } },
  { name: 'settlement', overrides: { settlements: [{ country: 'TG', destination: 'bank_account', min: 1, max: 2, unit: 'business_days', source: 'evidence' }] } },
  { name: 'integration fact', overrides: { integration: { sandbox: { value: 'self_serve', source: 'evidence' } } } },
  { name: 'onboarding fact', overrides: { onboarding: { days: { value: { min: 1, max: 5 }, source: 'evidence' } } } },
  { name: 'headquarters', overrides: { headquarters: { value: 'TG', source: 'evidence' } } },
  { name: 'parent', overrides: { parent: { value: 'big-pay', source: 'evidence' } } },
  { name: 'lifecycle', overrides: { lifecycle: { value: 'acquired', source: 'evidence' } } },
];

export const REFERENCE_DATA: Omit<Dataset, 'providers' | 'registers'> = {
  countries: [
    { code: 'TG', name_en: 'Togo', name_fr: 'Togo', region: 'west', currency: 'XOF' },
    { code: 'CM', name_en: 'Cameroon', name_fr: 'Cameroun', region: 'central', currency: 'XAF' },
  ],
  places: [{ country: 'TG', aliases: ['Lomé'] }],
  currencies: [
    { code: 'XOF', name: 'West African CFA franc' },
    { code: 'XAF', name: 'Central African CFA franc' },
  ],
  brands: [{ id: 'mtn-momo', name: 'MTN MoMo', kind: 'mobile_money', countries: ['TG'] }],
  regulators: [
    { id: 'bceao', name: 'BCEAO', countries: ['TG'], website: 'https://www.bceao.int' },
    { id: 'beac', name: 'BEAC', countries: ['CM'], website: 'https://www.beac.int' },
  ],
  logos: [],
  brandLogos: [],
  methodLogos: [],
  glossary: [],
};

export const REGISTER: RegisterFile = {
  file: 'data/registers/umoa.json',
  register: {
    register: 'Test register',
    regulator: 'bceao',
    source_url: REGISTER_URL,
    as_of: '2026-06-29',
    observed_at: '2026-10-20',
    entries: [
      { country: 'TG', type: 'payment_institution', number: 'EP.TG.001/2026', holder: 'ACME TOGO', brand: null },
      { country: 'TG', type: 'e_money_institution', number: 'EME.TG.001/2026', holder: 'Acme Money', brand: null },
    ],
  },
};
