import { LOCALES, type Locale } from '../i18n/locales';
import { localePath } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { OpenData } from './open-data-types';
import { recordDate } from './sitemap-lastmod';
import { REPOSITORY_URL } from './site-links';

/** Licence of the data, as stated in `data/LICENSE`. */
export const DATA_LICENCE_URL = 'https://creativecommons.org/licenses/by-sa/4.0/';

export const OPEN_DATA_JSON_PATH = '/data/providers.json';
export const OPEN_DATA_CSV_PATH = '/data/coverage.csv';

const CSV_HEADER = ['provider_slug', 'provider_name', 'country', 'collection', 'payout', 'merchant_onboarding', 'methods', 'currencies', 'note', 'source_url', 'observed_at', 'sheet_url'];

/** Byte order mark: without it a spreadsheet misreads accented names. */
const CSV_BOM = '\uFEFF';

/** The download built from published records only: the caller never passes drafts. */
export function openData(site: URL, published: readonly Provider[]): OpenData {
  return {
    name: 'Paymap open data: payment providers in Africa',
    license: DATA_LICENCE_URL,
    attribution: `Paymap, ${new URL('/', site).href}`,
    repository: REPOSITORY_URL,
    updated: published.map(recordDate).reduce((latest, date) => (date > latest ? date : latest), ''),
    providers: published.map((provider) => ({
      ...provider,
      sheets: Object.fromEntries(LOCALES.map((locale) => [locale, new URL(localePath(locale, `/providers/${provider.slug}`), site).href])) as Record<Locale, string>,
    })),
  };
}

/** One line per sourced coverage entry. An empty cell means no source says either way, never "no". */
export function coverageCsv(site: URL, published: readonly Provider[]): string {
  const rows = published.flatMap((provider) => coverageRows(site, provider));

  return CSV_BOM + [CSV_HEADER, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

function coverageRows(site: URL, provider: Provider): string[][] {
  const sheet = new URL(localePath('en', `/providers/${provider.slug}`), site).href;

  return provider.coverage.map((entry) => {
    const source = provider.sources[entry.source];

    if (source === undefined) {
      throw new Error(`${provider.slug}: unknown source ${entry.source}`);
    }

    const methods = entry.methods.map((method) => ('brand' in method && method.brand !== undefined ? `${method.kind}:${method.brand}` : method.kind));

    return [
      provider.slug,
      provider.name,
      entry.country,
      String(entry.collection ?? ''),
      String(entry.payout ?? ''),
      String(entry.merchant_onboarding ?? ''),
      methods.join('|'),
      entry.currencies.join('|'),
      entry.note ?? '',
      source.url,
      source.observed_at,
      sheet,
    ];
  });
}

/** Spreadsheets run a cell that starts like a formula: such a value is kept as text with a leading quote. */
function csvCell(value: string): string {
  const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;

  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
