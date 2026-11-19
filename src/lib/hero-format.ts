import type { HeroPickerStrings } from '../i18n/home-types';
import type { FeeRow, HeroMethod, HeroState, HeroView } from './hero-types';
import { offerParam } from './offer-address';

/** Non-breaking space: `10 000 XOF` never splits across two lines. */
const NBSP = ' ';

/** `10 000 XOF` in French, `10,000 XOF` in English. */
export function formatAmount(amount: number, currency: string, numbers: string): string {
  const value = new Intl.NumberFormat(numbers, { maximumFractionDigits: 2 }).format(amount).replace(/\s/g, NBSP);

  return currency === '' ? value : `${value}${NBSP}${currency}`;
}

/** `5,5` in French, `5.5` in English. */
export function formatScore(score: number, numbers: string): string {
  return new Intl.NumberFormat(numbers, { maximumFractionDigits: 1 }).format(score);
}

/** Replaces each `{key}` of a string with its value. */
export function fill(text: string, values: Readonly<Record<string, string | number>>): string {
  return text.replace(/\{(\w+)\}/g, (match, key: string) => String(values[key] ?? match));
}

/**
 * Button text for the matching providers. When none takes every chosen method, it says how
 * many of them the providers shown take: "See the 3 providers that take 2 of 3".
 */
export function seeLabel(strings: HeroPickerStrings, view: Pick<HeroView, 'matches' | 'answered'>, chosen: number): string {
  const count = view.matches.length;
  if (count === 0) return strings.none;

  const wording = view.answered < chosen ? strings.partial : strings.see;
  const values = { n: count, k: view.answered, t: chosen };

  return fill(count === 1 ? wording.one : wording.other, values);
}

/** Pill text: the first method named, the others counted, `Orange Money +2`. */
export function methodsLabel(methods: readonly HeroMethod[]): string {
  const [first, ...others] = methods;
  if (first === undefined) return '';

  return others.length === 0 ? first.name : `${first.name}${NBSP}+${others.length}`;
}

/** The catalogue filtered on the choice, with the same address the catalogue reads. */
export function catalogueHref(catalogue: string, state: HeroState): string {
  const params = new URLSearchParams();

  for (const method of state.methods) params.append('offer', offerParam(state.country, method));
  if (state.profile === 'individual') params.set('profile', 'individual');

  return `${catalogue}?${params.toString()}`;
}

/** Width of each fee bar, in percent of the highest fee shown. */
export function barWidths(rows: readonly FeeRow[]): number[] {
  const highest = Math.max(0, ...rows.map((row) => row.fee));

  return rows.map((row) => (highest === 0 ? 0 : Math.round((row.fee / highest) * 1000) / 10));
}
