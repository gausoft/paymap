import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { integrationFacts, onboardingFacts } from '../src/lib/site-facts';
import { feeGroups } from '../src/lib/site-fees';
import type { Lookups } from '../src/lib/site-types';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

const LOOKUPS: Lookups = {
  currencies: new Map(),
  brands: new Map([['mtn-momo', 'MTN MoMo']]),
  regulators: new Map(),
  seals: new Map(),
  unions: new Map([
    ['TG', 'uemoa'],
    ['BJ', 'uemoa'],
    ['SN', 'uemoa'],
  ]),
  marks: new Map(),
  brandBadges: new Map(),
  methodBadges: new Map(),
};

const MOMO = { kind: 'mobile_money', brand: 'mtn-momo' };
const CARD = { kind: 'card' };

function fee(country: string, method: object, percent: number, extra: object = {}): object {
  return { country, method, direction: 'collection', percent, payer: 'merchant', source: 'evidence', ...extra };
}

function groups(fees: object[], slug = 'two-pay', coverage: object[] = []): ReturnType<typeof feeGroups> {
  const record = providerSchema.parse(provider({ slug, sources: { evidence: SOURCE }, fees, coverage }));

  return feeGroups(record, LOOKUPS, PROVIDER_EN);
}

describe('feeGroups', () => {
  it('makes one tab per plan, in data order, and names the fees without plan', () => {
    const [group] = groups([fee('TG', MOMO, 1, { plan: 'Pro' }), fee('TG', MOMO, 2), fee('BJ', MOMO, 1, { plan: 'Pro' })]);

    expect(group?.countries).toBe(2);
    expect(group?.tabs.map((tab) => tab.label)).toEqual(['Pro', 'No plan']);
  });

  it('says once, below the grid, what every fee of the tab shares', () => {
    const [group] = groups([fee('TG', MOMO, 1, { vat_included: false, note: 'Same everywhere.' }), fee('BJ', MOMO, 2, { vat_included: false, note: 'Same everywhere.' })]);
    const tab = group?.tabs[0];

    expect(tab?.common).toBe('Paid by the merchant · VAT excluded');
    expect(tab?.note).toBe('Same everywhere.');
    expect(tab?.footnotes).toEqual([]);
    expect(tab?.rows.flatMap((row) => row.cells.flat()).map((line) => line.detail)).toEqual(['', '']);
  });

  it('puts under the column title the payer its fees share when the tab does not', () => {
    const [group] = groups([fee('TG', MOMO, 1), fee('TG', CARD, 2, { payer: 'customer' })]);

    expect(group?.tabs[0]?.common).toBe('');
    expect(group?.tabs[0]?.columns.map((column) => column.detail)).toEqual(['Paid by the merchant', 'Paid by the customer']);
  });

  it('numbers the notes that differ and marks a note a whole row shares on its country', () => {
    const [group] = groups([fee('TG', MOMO, 1, { note: 'First month free.' }), fee('TG', CARD, 2, { note: 'First month free.' }), fee('BJ', MOMO, 1, { note: 'Monthly fee.' })]);
    const tab = group?.tabs[0];

    expect(tab?.footnotes).toEqual(['First month free.', 'Monthly fee.']);
    expect(tab?.rows.map((row) => [row.country, row.marks])).toEqual([
      ['TG', [1]],
      ['BJ', [2]],
    ]);
    expect(tab?.rows[0]?.cells.flat().flatMap((line) => line.marks)).toEqual([]);
  });

  it('numbers the notes in the order the grid shows them', () => {
    const [group] = groups([fee('TG', MOMO, 1, { note: 'Shown second.' }), fee('BJ', MOMO, 2, { note: 'Shown first.' }), fee('TG', MOMO, 3, { note: 'Shown second.' })]);
    const tab = group?.tabs[0];

    expect(tab?.rows.map((row) => [row.country, row.marks])).toEqual([
      ['TG', [1]],
      ['BJ', [2]],
    ]);
    expect(tab?.footnotes).toEqual(['Shown second.', 'Shown first.']);
  });

  it('marks once on the column title a note every country of the column shares', () => {
    const [group] = groups([fee('TG', MOMO, 1, { note: 'To a wallet.' }), fee('BJ', MOMO, 1, { note: 'To a wallet.' }), fee('TG', CARD, 2, { note: 'To a bank.' }), fee('BJ', CARD, 2, { note: 'To a bank.' })]);
    const tab = group?.tabs[0];

    expect(tab?.columns.map((column) => column.marks)).toEqual([[1], [2]]);
    expect(tab?.footnotes).toEqual(['To a wallet.', 'To a bank.']);
    expect(tab?.rows.flatMap((row) => [...row.marks, ...row.cells.flat().flatMap((line) => line.marks)])).toEqual([]);
  });

  it('shows every footnote once at least and no mark without its text', () => {
    const [group] = groups([
      fee('TG', MOMO, 1, { note: 'Shared.' }),
      fee('BJ', MOMO, 1, { note: 'Shared.' }),
      fee('TG', CARD, 2, { note: 'Shared.' }),
      fee('BJ', CARD, 2, { note: 'Card only.' }),
    ]);
    const tab = group?.tabs[0];
    const shown = [...(tab?.columns.flatMap((column) => column.marks) ?? []), ...(tab?.rows.flatMap((row) => [...row.marks, ...row.cells.flat().flatMap((line) => line.marks)]) ?? [])];

    expect(tab?.columns.map((column) => column.marks)).toEqual([[1], []]);
    expect(tab?.footnotes).toEqual(['Shared.', 'Card only.']);
    expect([...new Set(shown)].sort()).toEqual([1, 2]);
  });

  it('keeps a missing method as an empty cell', () => {
    const [group] = groups([fee('TG', MOMO, 1), fee('SN', MOMO, 1), fee('SN', CARD, 2)]);

    expect(group?.tabs[0]?.rows[0]?.cells.map((cell) => cell.length)).toEqual([1, 0]);
  });

  it('names each column when the provider own brand has several', () => {
    const [group] = groups([fee('TG', { kind: 'wallet', brand: 'two-pay' }, 1), fee('TG', { kind: 'card', brand: 'two-pay' }, 2, { card_origin: 'international' })]);

    expect(group?.tabs[0]?.columns.map((column) => column.label)).not.toContain('Fee');
  });

  it('gives each country its own row, even with the same fees, in the coverage order', () => {
    const covered = (country: string): object => ({ country, collection: true, methods: [MOMO], currencies: ['XOF'], source: 'evidence' });
    const [group] = groups([fee('TG', MOMO, 1), fee('BJ', MOMO, 1), fee('SN', MOMO, 2)], 'two-pay', [covered('SN'), covered('BJ')]);

    expect(group?.tabs[0]?.rows.map((row) => row.country)).toEqual(['SN', 'BJ', 'TG']);
  });

  it('names the monetary union on a regional card column when every country shares it', () => {
    const [group] = groups([fee('TG', CARD, 1, { card_origin: 'regional' }), fee('TG', CARD, 2, { card_origin: 'international' })]);

    expect(group?.tabs[0]?.columns.map((column) => column.label)).toEqual(['UEMOA cards', 'Cards from outside UEMOA']);
  });

  it('names a method other than cards before its card origin', () => {
    const [group] = groups([fee('KE', CARD, 3.8, { card_origin: 'international' }), fee('KE', { kind: 'apple_pay' }, 3.8, { card_origin: 'international' })]);
    const labels = group?.tabs[0]?.columns.map((column) => column.label) ?? [];

    expect(new Set(labels).size).toBe(2);
    expect(labels[1]).toMatch(/^Apple Pay · /);
  });

  it('calls the column of the provider own brand just the fee', () => {
    const [group] = groups([fee('TG', { kind: 'wallet', brand: 'two-pay' }, 1)]);

    expect(group?.tabs[0]?.columns.map((column) => column.label)).toEqual(['Fee']);
  });
});

describe('integrationFacts', () => {
  it('colours a sourced answer by its level in the transparency index and leaves an unsourced one blank', () => {
    const record = providerSchema.parse(
      provider({
        sources: { evidence: SOURCE },
        integration: {
          public_docs: { value: true, source: 'evidence' },
          sandbox: { value: 'none', source: 'evidence' },
          official_sdks: { value: [], source: 'evidence' },
        },
      }),
    );
    const facts = integrationFacts(record, PROVIDER_EN);
    const find = (label: string): (typeof facts)[number] | undefined => facts.find((entry) => entry.label === label);

    expect(find(PROVIDER_EN.facts.publicDocs)?.pill).toBe('good');
    expect(find(PROVIDER_EN.facts.testMode)).toMatchObject({ pill: 'bad', value: 'No' });
    expect(find(PROVIDER_EN.facts.sdks)).toMatchObject({ pill: 'bad', value: 'None' });
    expect(find(PROVIDER_EN.facts.statusPage)?.value).toBeNull();
  });

  it('links a status page and shows it by its short address', () => {
    const record = providerSchema.parse(
      provider({ sources: { evidence: SOURCE }, integration: { status_page: { value: 'https://status.example.com/', source: 'evidence' } } }),
    );
    const status = integrationFacts(record, PROVIDER_EN).find((entry) => entry.label === PROVIDER_EN.facts.statusPage);

    expect(status).toMatchObject({ value: 'status.example.com', href: 'https://status.example.com/' });
    expect(status?.pill).toBeUndefined();
  });
});

describe('onboardingFacts', () => {
  it('says how to apply and keeps a deposit plain whatever the answer', () => {
    const record = providerSchema.parse(
      provider({
        sources: { evidence: SOURCE },
        onboarding: { signup: { value: 'on_request', source: 'evidence' }, security_deposit: { value: true, source: 'evidence' } },
      }),
    );
    const facts = onboardingFacts(record, PROVIDER_EN);

    expect(facts[0]).toMatchObject({ label: PROVIDER_EN.facts.signup, value: 'On request, after contacting the provider' });
    expect(facts.find((entry) => entry.label === PROVIDER_EN.facts.securityDeposit)?.pill).toBe('plain');
  });
});
