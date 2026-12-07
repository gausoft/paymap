import type { LoadContext } from './load-types';

type Row = Record<string, unknown>;

/** One dimension of a rule: the list key it may use and the single key the schema reads. */
interface Dimension {
  many: string;
  one: string;
}

const COUNTRIES: Dimension = { many: 'countries', one: 'country' };
const METHODS: Dimension = { many: 'methods', one: 'method' };

/**
 * Puts the fee rows of a sheet in the form the schema describes: one row per country and way to pay.
 * A rule written with `countries` and/or `methods` stands for every combination of them, countries first.
 * A malformed rule is reported against the sheet and left as written, so the schema reports it too.
 */
export function expandFees(ctx: LoadContext, file: string, sheet: Row): void {
  const fees = sheet['fees'];

  if (Array.isArray(fees)) {
    sheet['fees'] = fees.flatMap((rule: unknown, index: number) => expandRule(ctx, { file, path: `fees.${index}` }, rule));
  }
}

function expandRule(ctx: LoadContext, at: { file: string; path: string }, rule: unknown): unknown[] {
  if (typeof rule !== 'object' || rule === null || Array.isArray(rule)) {
    return [rule];
  }

  const row = rule as Row;
  const countries = fragments(ctx, at, row, COUNTRIES);
  const methods = fragments(ctx, at, row, METHODS);

  if (countries === undefined || methods === undefined) {
    return [rule];
  }

  const rest = Object.fromEntries(Object.entries(row).filter(([key]) => key !== COUNTRIES.many && key !== METHODS.many));

  return countries.flatMap((country) => methods.map((method) => ({ ...country, ...method, ...rest })));
}

/** The pieces a rule contributes in one dimension: one per listed value, or a single empty piece when the row names its own. */
function fragments(ctx: LoadContext, at: { file: string; path: string }, row: Row, dimension: Dimension): Row[] | undefined {
  const list = row[dimension.many];

  if (list === undefined) {
    return [{}];
  }

  if (!Array.isArray(list) || list.length === 0) {
    ctx.issues.push({ file: at.file, path: `${at.path}.${dimension.many}`, message: 'Must be a non-empty list' });
    return undefined;
  }

  if (row[dimension.one] !== undefined) {
    ctx.issues.push({ file: at.file, path: at.path, message: `A rule holds "${dimension.one}" or "${dimension.many}", not both` });
    return undefined;
  }

  return list.map((value: unknown) => ({ [dimension.one]: value }));
}
