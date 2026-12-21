import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { DATA_FR, DATA_FR_BY_PROVIDER } from '../src/i18n/data-fr';
import { dataText } from '../src/i18n/data-text';
import { displayedTexts } from '../src/lib/data-texts';
import { textPairs } from '../src/lib/data-translations';
import { loadDataset } from '../src/lib/load-dataset';
import { layoutOfPath, wrapPart } from '../src/lib/provider-parts';
import type { Provider } from '../src/schema/provider';

const root = fileURLToPath(new URL('..', import.meta.url));
const { dataset, issues } = loadDataset(root);
const providers = dataset.providers.map(({ provider }) => provider);
const verified = providers.filter((provider) => provider.status === 'verified');

/** Every English and French pair written in the data files of the provider folders, with the file that holds it. */
function writtenPairs(): { file: string; english: string; french: string }[] {
  const pairs: { file: string; english: string; french: string }[] = [];

  for (const slug of readdirSync(join(root, 'data/providers'), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)) {
    for (const dir of [slug, `${slug}/fees`].filter((candidate) => existsSync(join(root, 'data/providers', candidate)))) {
      for (const name of readdirSync(join(root, 'data/providers', dir)).filter((file) => file.endsWith('.json'))) {
        const layout = layoutOfPath(dir === slug ? name : `fees/${name}`);
        const wrapped = layout === undefined ? undefined : wrapPart(layout, JSON.parse(readFileSync(join(root, 'data/providers', dir, name), 'utf8')));

        for (const [english, french] of wrapped === undefined ? [] : textPairs(wrapped)) {
          pairs.push({ file: `${dir}/${name}`, english, french });
        }
      }
    }
  }

  return pairs;
}

describe('texts written in several languages, in the data files', () => {
  it('loads the whole directory without a single issue: verified texts are all { en, fr } objects', () => {
    expect(issues).toEqual([]);
  });

  it('has a French version of every text a verified provider shows', () => {
    const missing = verified.flatMap((provider) =>
      displayedTexts(provider)
        .filter((text) => !Object.hasOwn(DATA_FR_BY_PROVIDER[provider.slug] ?? {}, text))
        .map((text) => `${provider.slug}: ${text}`),
    );

    expect(missing).toEqual([]);
  });

  it('keeps in the French tables only texts that the provider shows', () => {
    const unused = Object.entries(DATA_FR_BY_PROVIDER).flatMap(([slug, table]) => {
      const shown = new Set(displayedTexts(providers.find((provider) => provider.slug === slug) ?? ({} as never)));

      return Object.keys(table).filter((text) => !shown.has(text)).map((text) => `${slug}: ${text}`);
    });

    expect(unused).toEqual([]);
  });

  it('gives one English text one French version, in every file and within a file', () => {
    const versions = new Map<string, Set<string>>();

    for (const { english, french } of writtenPairs()) {
      versions.set(english, (versions.get(english) ?? new Set()).add(french));
    }

    expect([...versions].filter(([, french]) => french.size > 1).map(([english]) => english)).toEqual([]);
  });

  it('merges into the table the site reads every provider that shows at least one text', () => {
    const showing = providers.filter((provider) => displayedTexts(provider).length > 0).map((provider) => provider.slug);

    expect(Object.keys(DATA_FR).length).toBeGreaterThan(0);
    expect(Object.keys(DATA_FR_BY_PROVIDER).sort()).toEqual(verified.map((provider) => provider.slug).filter((slug) => showing.includes(slug)).sort());
  });

  it('pairs only own properties of a text object', () => {
    const wrapped = { summary: JSON.parse('{"constructor":"x"}') as unknown, notice: { value: { en: 'Notice', fr: 'Avis' } } };

    expect(textPairs(wrapped)).toEqual([['Notice', 'Avis']]);
  });

  it('lists every free-text field of a sheet, and only those, in displayedTexts', () => {
    const fact = (note: string, value?: string[]): object => ({ ...(value === undefined ? {} : { value }), note, source: 's' });
    const sheet = {
      summary: 'summary',
      notice: { value: 'notice', source: 's' },
      coverage: [{ note: 'coverage-note', source: 's' }],
      fees: [{ plan: 'fee-plan', note: 'fee-note' }],
      settlements: [{ note: 'settlement-note' }],
      integration: Object.fromEntries(
        ['public_docs', 'sandbox', 'webhook_signature', 'official_sdks', 'public_pricing', 'pricing_route', 'status_page'].map((key) => [key, fact(`integration-${key}`)]),
      ),
      onboarding: {
        ...Object.fromEntries(['signup', 'individuals_allowed', 'days', 'security_deposit'].map((key) => [key, fact(`onboarding-${key}`)])),
        documents: fact('documents-note', ['document-one', 'document-two']),
      },
      operations: {
        ...Object.fromEntries(['merchant_balance', 'transaction_limits', 'recurring_payments', 'ecommerce_plugins'].map((key) => [key, fact(`operations-${key}`)])),
        payout_requirements: fact('payout-note', ['payout-one']),
        prohibited_activities: fact('prohibited-note', ['prohibited-one']),
      },
      licences: [{ note: 'licence-note' }],
      sources: { s: { note: 'source-note' } },
      incidents: [{ summary: 'incident-summary' }],
    };
    const expected = [
      'summary', 'notice', 'coverage-note', 'fee-plan', 'fee-note', 'settlement-note',
      'integration-public_docs', 'integration-sandbox', 'integration-webhook_signature', 'integration-official_sdks',
      'integration-public_pricing', 'integration-pricing_route', 'integration-status_page',
      'onboarding-signup', 'onboarding-individuals_allowed', 'onboarding-days', 'onboarding-security_deposit', 'documents-note',
      'operations-merchant_balance', 'operations-transaction_limits', 'operations-recurring_payments', 'operations-ecommerce_plugins',
      'payout-note', 'prohibited-note', 'document-one', 'document-two', 'payout-one', 'prohibited-one',
    ];

    expect(displayedTexts(sheet as unknown as Provider).sort()).toEqual(expected.sort());
  });
});

describe('French versions of data text', () => {
  it('shows the French version on French pages and the data as is on English pages', () => {
    expect(dataText('fr', 'Integration')).toBe('Intégration');
    expect(dataText('en', 'Integration')).toBe('Integration');
    expect(dataText('fr', 'A text without a French version')).toBe('A text without a French version');
  });

  it('does not take an inherited property of the table for a French version', () => {
    expect(dataText('fr', 'constructor')).toBe('constructor');
    expect(dataText('fr', '__proto__')).toBe('__proto__');
  });
});

describe('contributions service', () => {
  it('imports the page texts without the data files, which only the site build can read', () => {
    expect(readFileSync('src/i18n/translate.ts', 'utf8')).not.toMatch(/data-fr|import\.meta\.glob/);
  });
});
