import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import { FEE_DIRECTIONS } from '../schema/constants';
import { methodKey } from './offer-match';
import { bandText, feeText, methodName } from './site-format';
import type { FeeGridRow, FeeGroup, FeeLine, FeeTab, Lookups } from './site-types';

type Fee = Provider['fees'][number];

/** Payer, VAT and note said once on a column title, and what no cell needs to repeat. */
interface Lift {
  payer: Fee['payer'];
  vat: boolean | undefined;
  note: string | undefined;
  lifted: { payer: boolean; vat: boolean };
}

/** What the grid needs besides the fees themselves. */
interface GridContext {
  provider: Provider;
  lookups: Lookups;
  strings: ProviderStrings;
}

/**
 * Fees by direction in the schema order, then one tab per plan in data order. Each tab is a
 * grid with one row per country, in coverage order, and one column per method, and whatever every fee of the tab shares is said once below it.
 */
export function feeGroups(provider: Provider, lookups: Lookups, strings: ProviderStrings): FeeGroup[] {
  const context: GridContext = { provider, lookups, strings };
  const groups: FeeGroup[] = [];

  for (const direction of FEE_DIRECTIONS) {
    const fees = provider.fees.filter((fee) => fee.direction === direction);

    if (fees.length > 0) {
      groups.push({ direction, countries: distinct(fees.map((fee) => fee.country)).length, tabs: tabs(fees, context) });
    }
  }

  return groups;
}

function tabs(fees: Fee[], context: GridContext): FeeTab[] {
  const plans = distinct(fees.map((fee) => fee.plan ?? null));

  return plans.map((plan) => feeTab(fees.filter((fee) => (fee.plan ?? null) === plan), plan, plans.length, context));
}

function feeTab(fees: Fee[], plan: string | null, planCount: number, context: GridContext): FeeTab {
  const { strings } = context;
  const locale = strings.locale;
  const payer = shared(fees, (fee) => fee.payer);
  const vat = shared(fees, (fee) => fee.vat_included);
  const note = shared(fees, (fee) => fee.note);
  const footnotes = note === undefined ? distinct(fees.flatMap((fee) => (fee.note === undefined ? [] : [fee.note]))) : [];

  const common = [
    plan !== null && planCount === 1 ? strings.fees.plan(dataText(locale, plan)) : undefined,
    payer === undefined ? undefined : strings.fees.payers[payer],
    vat === undefined ? undefined : vat ? strings.fees.vatIncluded : strings.fees.vatExcluded,
  ].filter((part) => part !== undefined);

  const columns = distinct(fees.map(columnKey));
  const lifts = new Map(columns.map((key) => [key, columnLift(fees.filter((fee) => columnKey(fee) === key), { payer, vat, note })]));
  const line = (fee: Fee): FeeLine => feeLine(fee, footnotes, lifts.get(columnKey(fee)) as Lift, strings);
  const heads = columns.map((key) => columnMarks(lifts.get(key) as Lift, footnotes));
  const grid = countryOrder(fees, context.provider).map((country) => gridRow(fees, country, columns, line));
  const { heads: marks, rows, order } = readingOrder(heads, grid);

  return {
    label: plan === null ? strings.fees.noPlan : dataText(locale, plan),
    columns: columns.map((key, c) => ({
      ...columnName(fees.find((fee) => columnKey(fee) === key) as Fee, fees, context),
      detail: liftText(lifts.get(key) as Lift, strings),
      marks: marks[c] ?? [],
    })),
    rows,
    common: common.join(' · '),
    note: note === undefined ? null : dataText(locale, note),
    footnotes: order.map((mark) => dataText(locale, footnotes[mark - 1] as string)),
  };
}

/** Footnotes renumbered in the order a reader meets them: column titles, then row by row. */
function readingOrder(heads: number[][], rows: FeeGridRow[]): { heads: number[][]; rows: FeeGridRow[]; order: number[] } {
  const order = distinct([...heads.flat(), ...rows.flatMap((row) => [...row.marks, ...row.cells.flat().flatMap((entry) => entry.marks)])]);
  const renumber = (marks: number[]): number[] => marks.map((mark) => order.indexOf(mark) + 1);

  return {
    heads: heads.map(renumber),
    rows: rows.map((row) => ({ ...row, marks: renumber(row.marks).sort((a, b) => a - b), cells: row.cells.map((cell) => cell.map((entry) => ({ ...entry, marks: renumber(entry.marks) }))) })),
    order,
  };
}

/** The value every fee has, `undefined` when one differs or none states it. */
function shared<T>(fees: Fee[], read: (fee: Fee) => T | undefined): T | undefined {
  const values = distinct(fees.map(read));

  return values.length === 1 ? values[0] : undefined;
}

function columnKey(fee: Fee): string {
  return `${methodKey(fee.method)}:${fee.card_origin ?? ''}`;
}

/**
 * Payer, VAT and note a column shares when the tab as a whole does not: said once on the column
 * title. A note is lifted only from a column of several countries, where it would repeat.
 * `lifted` marks what is already said, for the tab or for the column.
 */
function columnLift(fees: Fee[], tab: { payer: Fee['payer'] | undefined; vat: boolean | undefined; note: string | undefined }): Lift {
  const payer = tab.payer === undefined ? shared(fees, (fee) => fee.payer) : undefined;
  const vat = tab.vat === undefined ? shared(fees, (fee) => fee.vat_included) : undefined;
  const several = distinct(fees.map((fee) => fee.country)).length > 1;
  const note = tab.note === undefined && several ? shared(fees, (fee) => fee.note) : undefined;

  return { payer, vat, note, lifted: { payer: tab.payer !== undefined || payer !== undefined, vat: tab.vat !== undefined || vat !== undefined } };
}

function columnMarks(lift: Lift, footnotes: string[]): number[] {
  return lift.note === undefined ? [] : [footnotes.indexOf(lift.note) + 1];
}

function liftText(lift: Lift, strings: ProviderStrings): string {
  const { fees } = strings;
  const parts = [
    lift.payer === undefined ? undefined : fees.payers[lift.payer],
    lift.vat === undefined ? undefined : lift.vat ? fees.vatIncluded : fees.vatExcluded,
  ];

  return parts.filter((part) => part !== undefined).join(' · ');
}

function feeLine(fee: Fee, footnotes: string[], lift: Lift, strings: ProviderStrings): FeeLine {
  const { fees } = strings;
  const detail = [
    bandText(fee, strings),
    lift.lifted.payer || fee.payer === undefined ? '' : fees.payers[fee.payer],
    lift.lifted.vat || fee.vat_included === undefined ? '' : fee.vat_included ? fees.vatIncluded : fees.vatExcluded,
  ].filter((part) => part !== '');

  const mark = fee.note === undefined || lift.note !== undefined ? -1 : footnotes.indexOf(fee.note);

  return { text: feeText(fee, strings), detail: detail.join(' · '), marks: mark === -1 ? [] : [mark + 1] };
}

/** One row per country, in the order of the coverage table; a country it lacks comes after. */
function countryOrder(fees: Fee[], provider: Provider): string[] {
  const countries = distinct(fees.map((fee) => fee.country));
  const covered = distinct(provider.coverage.map((entry) => entry.country)).filter((country) => countries.includes(country));

  return [...covered, ...countries.filter((country) => !covered.includes(country))];
}

/** A footnote every fee of the row shares is marked once, on the country. */
function gridRow(fees: Fee[], country: string, columns: string[], line: (fee: Fee) => FeeLine): FeeGridRow {
  const own = fees.filter((fee) => fee.country === country);
  const cells = columns.map((key) => own.filter((fee) => columnKey(fee) === key).map(line));
  const lines = cells.flat();
  const marks = distinct(lines.flatMap((entry) => entry.marks)).filter((mark) => lines.every((entry) => entry.marks.includes(mark)));

  return {
    country,
    marks,
    cells: cells.map((cell) => cell.map((entry) => ({ ...entry, marks: entry.marks.filter((mark) => !marks.includes(mark)) }))),
  };
}

/**
 * The provider's own brand needs no name on its own sheet. A card column says where cards come
 * from, and names the monetary union when every country of the tab belongs to the same one.
 * Another method with a card origin (Apple Pay at the international rate) keeps its own name first.
 */
function columnName(fee: Fee, fees: Fee[], context: GridContext): { label: string; method: Fee['method']; origin: string; own: boolean } {
  const ownColumns = distinct(fees.filter((entry) => entry.method.brand === context.provider.slug).map(columnKey));
  const own = fee.method.brand === context.provider.slug && ownColumns.length === 1;
  const origin = fee.card_origin === undefined ? '' : originLabel(fee.card_origin, fees, context);

  return { label: own ? context.strings.fees.fee : columnLabel(fee, origin, context), method: fee.method, origin, own };
}

function columnLabel(fee: Fee, origin: string, context: GridContext): string {
  const { lookups, strings } = context;

  if (fee.card_origin === undefined) {
    return methodName(fee.method, lookups, strings);
  }

  const brand = fee.method.brand === undefined ? undefined : lookups.brands.get(fee.method.brand);

  if (fee.method.kind !== 'card') {
    return `${methodName(fee.method, lookups, strings)} · ${origin}`;
  }

  return brand === undefined ? origin : `${brand} · ${origin}`;
}

function originLabel(cardOrigin: NonNullable<Fee['card_origin']>, fees: Fee[], context: GridContext): string {
  const { lookups, strings } = context;

  const unions = distinct(fees.map((entry) => lookups.unions.get(entry.country)));
  const union = unions.length === 1 ? unions[0] : undefined;

  if (union === undefined || cardOrigin === 'local') {
    return strings.fees.cardOrigins[cardOrigin];
  }

  return cardOrigin === 'regional' ? strings.fees.unionCards(union) : strings.fees.outsideUnionCards(union);
}

function distinct<T>(values: T[]): T[] {
  return [...new Set(values)];
}
