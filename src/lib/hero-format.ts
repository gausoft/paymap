import type { HeroPickerStrings } from '../i18n/home-types';
import type { FeeRow, HeroLicence, HeroMethod, HeroProvider, HeroState, HeroView } from './hero-types';
import { offerParam } from './offer-address';
import { TRANSPARENCY_POINTS, type PointLevel, type TransparencyPoint } from './transparency-types';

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

/** Rank of each level on the card: what the provider publishes first, what it lacks last. */
const LEVEL_RANK: Readonly<Record<PointLevel, number>> = { yes: 0, partial: 1, no: 2 };

/** The six points, published ones first, then partial, then missing, each group in the index order. */
export function orderedPoints(points: Readonly<Record<TransparencyPoint, PointLevel>>): TransparencyPoint[] {
  return [...TRANSPARENCY_POINTS].sort((a, b) => LEVEL_RANK[points[a]] - LEVEL_RANK[points[b]]);
}

/** Width of each fee bar, in percent of the highest fee shown. */
export function barWidths(rows: readonly FeeRow[]): number[] {
  const highest = Math.max(0, ...rows.map((row) => row.fee));

  return rows.map((row) => (highest === 0 ? 0 : Math.round((row.fee / highest) * 1000) / 10));
}

/**
 * Licence badge of the featured provider: the licence granted in the chosen country, else the
 * first one with its country named, so a Senegal licence never reads as one for Côte d'Ivoire.
 */
export function licenceLabel(strings: HeroPickerStrings, provider: HeroProvider, country: string): string {
  const licence = shownLicence(provider, country);
  if (licence === undefined) return '';

  return licence.country === country
    ? fill(strings.licensed, { regulator: licence.regulator })
    : fill(strings.licensedIn, { regulator: licence.regulator, country: licence.countryName });
}

/** What the seal itself reads: `BCEAO`, or `BCEAO · Sénégal` for a licence granted elsewhere. */
export function sealText(provider: HeroProvider, country: string): string {
  const licence = shownLicence(provider, country);
  if (licence === undefined) return '';

  return licence.country === country ? licence.regulator : `${licence.regulator} · ${licence.countryName}`;
}

/** Colours of the seal as inline style, the site's own when the regulator's are not recorded. */
export function sealStyle(provider: HeroProvider, country: string): string {
  const seal = shownLicence(provider, country)?.seal;

  return seal === undefined ? '' : `--seal-fill:${seal.fill};--seal-ink:${seal.ink}`;
}

/** The licence granted in the chosen country, else the first one. */
function shownLicence(provider: HeroProvider, country: string): HeroLicence | undefined {
  return provider.licences.find((licence) => licence.country === country) ?? provider.licences[0];
}

/** Beside a fee: whether it includes VAT, or that the source does not say. */
export function vatLabel(strings: HeroPickerStrings, vatIncluded: boolean | undefined): string {
  if (vatIncluded === undefined) return strings.vat.unknown;

  return vatIncluded ? strings.vat.included : strings.vat.excluded;
}

/** Under the fee rows: the day the pricing was read, or the oldest and newest days when they differ. */
export function pricedLabel(strings: HeroPickerStrings, rows: readonly FeeRow[]): string {
  const days = [...new Set(rows.map((row) => row.observed))].sort();
  const first = days[0];
  const last = days.at(-1);
  if (first === undefined || last === undefined) return '';

  const format = (iso: string): string => formatDay(iso, strings.numbers);

  return first === last ? fill(strings.pricedOn, { date: format(first) }) : fill(strings.pricedBetween, { from: format(first), to: format(last) });
}

/** `2026-11-04` as `04/11/2026`, in French and British English alike. */
function formatDay(iso: string, numbers: string): string {
  return new Intl.DateTimeFormat(numbers, { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`));
}
