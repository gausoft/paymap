import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { PriceCell, PriceColumn, PriceRow, PriceTable, Processor, RepeatedNote } from './price-table-types';
import { coverageView } from './site-coverage';
import { formatMoney, formatPercent, methodName } from './site-format';
import type { CoverageRow, Lookups } from './site-types';

type Fee = Provider['fees'][number];
type Kind = Fee['method']['kind'];

const COLUMN_ORDER: readonly Kind[] = ['wallet', 'mobile_money', 'card'];

/** Anything a single rate in a cell could not say: such a fee keeps the detailed cards. */
const DETAILS = ['cap', 'minimum', 'band', 'starting_rate', 'payer', 'vat_included', 'restricted_to', 'card_origin'] as const;

interface TableContext {
  provider: Provider;
  lookups: Lookups;
  strings: ProviderStrings;
  columns: PriceColumn[];
  note: string | undefined;
}

/**
 * The comparison table of a sheet, or `null` when its fees need the detailed cards. It fits
 * fees that only concern collection, are a percentage plus the same fixed amount everywhere,
 * and change with the plan: several rates for one method that a merchant compares by country.
 */
export function priceTable(provider: Provider, lookups: Lookups, strings: ProviderStrings): PriceTable | null {
  if (!fitsTable(provider.fees)) return null;

  const context: TableContext = { provider, lookups, strings, columns: columns(provider, lookups, strings), note: sharedNote(provider.fees) };
  const fixed = provider.fees[0]?.fixed;

  const rows = countries(provider).map((country) => row(country, context));
  const repeated = repeatedNotes(rows);

  return {
    columns: context.columns,
    rows: rows.map((entry) => ({ ...entry, notes: entry.notes.filter((note) => !repeated.some((said) => said.note === note)) })),
    fixed: fixed === undefined ? '' : formatMoney(fixed, strings.locale),
    note: context.note === undefined ? '' : dataText(strings.locale, context.note),
    repeated,
  };
}

/** A note word for word the same on several countries, in the order the rows first carry it. */
function repeatedNotes(rows: PriceRow[]): RepeatedNote[] {
  const found = new Map<string, string[]>();

  for (const entry of rows) {
    for (const note of entry.notes) found.set(note, [...(found.get(note) ?? []), entry.country]);
  }

  return [...found]
    .filter(([, countries]) => countries.length > 1)
    .map(([note, countries]) => ({ note, countries, everywhere: countries.length === rows.length }));
}

function fitsTable(fees: Fee[]): boolean {
  const plain = fees.every((fee) => fee.direction === 'collection' && fee.percent !== undefined && fee.plan_is_processor === true && fee.plan !== undefined && DETAILS.every((key) => fee[key] === undefined));
  const oneFixed = new Set(fees.map((fee) => JSON.stringify(fee.fixed ?? null))).size === 1;

  const oneRate = new Set(fees.map((fee) => `${fee.country} ${fee.plan} ${fee.method.kind}`)).size === fees.length;

  return plain && oneFixed && oneRate && new Set(fees.map((fee) => fee.plan)).size > 1;
}

function columns(provider: Provider, lookups: Lookups, strings: ProviderStrings): PriceColumn[] {
  const kinds = [...new Set(provider.fees.map((fee) => fee.method.kind))];
  const ordered = [...COLUMN_ORDER.filter((kind) => kinds.includes(kind)), ...kinds.filter((kind) => !COLUMN_ORDER.includes(kind))];

  return ordered.map((kind) => column(kind, provider, lookups, strings));
}

/** A wallet column carries the brand when the sheet has only one: `Wave` rather than `Wallet`. */
function column(kind: Kind, provider: Provider, lookups: Lookups, strings: ProviderStrings): PriceColumn {
  if (kind === 'wallet') {
    const methods = provider.fees.map((fee) => fee.method).filter((method) => method.kind === kind);
    const names = [...new Set(methods.map((method) => methodName(method, lookups, strings)))];
    const label = names.length === 1 ? (names[0] as string) : strings.prices.wallet;

    return { kind, label, short: label };
  }

  const label = kind === 'card' ? strings.prices.card : strings.methods[kind];

  return { kind, label, short: kind === 'mobile_money' ? strings.prices.mobileShort : label };
}

/** Countries with a fee, in the order of the coverage; a country it lacks comes after. */
function countries(provider: Provider): string[] {
  const priced = new Set(provider.fees.map((fee) => fee.country));
  const covered = coverageView(provider).rows.map((entry) => entry.country).filter((country) => priced.has(country));

  return [...covered, ...[...priced].filter((country) => !covered.includes(country))];
}

function row(country: string, context: TableContext): PriceRow {
  const fees = context.provider.fees.filter((fee) => fee.country === country);
  const methods = coverageView(context.provider).rows.find((entry) => entry.country === country)?.methods ?? [];
  const notes = [...new Set(fees.flatMap((fee) => (fee.note === undefined || fee.note === context.note ? [] : [fee.note])))];

  return {
    country,
    cells: context.columns.map((entry) => cell(entry.kind, fees, methods, context.strings)),
    methods,
    processors: processors(fees, context),
    notes: notes.map((note) => dataText(context.strings.locale, note)),
  };
}

/** The lowest and highest rate of a method in a country, marked when either is approximate. */
function cell(kind: Kind, fees: Fee[], methods: CoverageRow['methods'], strings: ProviderStrings): PriceCell {
  const priced = fees.filter((fee) => fee.method.kind === kind);

  if (priced.length === 0) {
    return { state: methods.some((method) => method.kind === kind) ? 'unstated' : 'absent' };
  }

  const rates = priced.map((fee) => fee.percent as number);
  const low = Math.min(...rates);
  const high = Math.max(...rates);
  const about = priced.some((fee) => fee.approximate === true && (fee.percent === low || fee.percent === high));
  const range = low === high ? formatPercent(low, strings.locale) : `${formatPercent(low, strings.locale)}–${formatPercent(high, strings.locale)}`;

  return { state: 'priced', rate: `${about ? '≈ ' : ''}${range} %` };
}

function processors(fees: Fee[], context: TableContext): Processor[] {
  const plans = [...new Set(fees.map((fee) => fee.plan as string))];

  return plans.map((plan) => ({
    name: dataText(context.strings.locale, plan),
    logo: context.lookups.marks.get(plan.toLowerCase()),
    rates: fees.filter((fee) => fee.plan === plan).map((fee) => ({
      label: context.columns.find((entry) => entry.kind === fee.method.kind)?.label ?? '',
      rate: `${fee.approximate === true ? '≈ ' : ''}${formatPercent(fee.percent as number, context.strings.locale)} %`,
    })),
  }));
}

/** The most frequent note, only when every fee carries one: a fee without a note must not inherit it. */
function sharedNote(fees: Fee[]): string | undefined {
  if (fees.some((fee) => fee.note === undefined)) return undefined;

  const counts = new Map<string, number>();

  for (const fee of fees) counts.set(fee.note as string, (counts.get(fee.note as string) ?? 0) + 1);

  return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
}
