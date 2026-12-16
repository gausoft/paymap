import type { Provider } from '../schema/provider';
import { methodKey } from './offer-match';
import type { CoverageRow, CoverageView, NoteScope } from './site-types';

type Entry = Provider['coverage'][number];

/**
 * The coverage table: one row per country, in data order. A country can have several
 * entries, for instance collection from the terms and payout from the developer docs.
 */
export function coverageView(provider: Provider): CoverageView {
  const countries = [...new Set(provider.coverage.map((entry) => entry.country))];
  const rows = countries.map((country) => coverageRow(provider, country));

  return {
    rows,
    singleCurrency: singleCurrency(rows),
    showMethods: rows.some((row) => row.methods.length > 0),
    notes: notes(provider),
    scopes: notes(provider).map((note) => scope(provider, note)),
  };
}

function notes(provider: Provider): string[] {
  return [...new Set(provider.coverage.flatMap((entry) => (entry.note === undefined ? [] : [entry.note])))];
}

function scope(provider: Provider, note: string): NoteScope {
  const carrying = provider.coverage.filter((entry) => entry.note === note);

  return { countries: [...new Set(carrying.map((entry) => entry.country))], entries: carrying.length };
}

function coverageRow(provider: Provider, country: string): CoverageRow {
  const entries = provider.coverage.filter((entry) => entry.country === country);
  const methods = new Map<string, Entry['methods'][number]>();

  for (const method of entries.flatMap((entry) => entry.methods)) {
    if (method.brand !== provider.slug) methods.set(methodKey(method), method);
  }

  return {
    country,
    collection: merged(entries.map((entry) => entry.collection)),
    payout: merged(entries.map((entry) => entry.payout)),
    methods: [...methods.values()],
    currencies: [...new Set(entries.flatMap((entry) => entry.currencies))],
  };
}

/** A sourced "yes" wins, then a sourced "no"; nothing sourced stays unknown. */
function merged(answers: Array<boolean | undefined>): boolean | undefined {
  if (answers.includes(true)) return true;

  return answers.includes(false) ? false : undefined;
}

function singleCurrency(rows: CoverageRow[]): string | null {
  const codes = new Set(rows.flatMap((row) => row.currencies));
  const [only] = codes;

  return codes.size === 1 && only !== undefined ? only : null;
}

/** Whether every country states collection and none says anything about sending. */
export function collectionOnly(view: CoverageView): boolean {
  return view.rows.length > 0 && view.rows.every((row) => row.collection === true && row.payout === undefined);
}
