import { countryName } from '../i18n/country-names';
import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/data-text';
import { SETTLEMENT_DESTINATIONS } from '../schema/constants';
import type { Provider } from '../schema/provider';
import { sourceLabel } from './site-sources';
import type { DelayParts, SettlementFact } from './settlement-types';

type Settlement = Provider['settlements'][number];

const HOUR = 60;
const DAY = 24 * HOUR;

/** Working days in a week: a run of business days may span a weekend for every five of them. */
const WORKING_DAYS = 5;
const WEEKEND_DAYS = 2;

/**
 * One row per stated settlement delay: statements naming no country first, then by country name
 * in the page language, then by account in the schema order. When two statements about the
 * same account cannot both be true, each row names its page, and `disputedCountries` says it
 * once above the rows, so the visitor sees every statement instead of one picked for them.
 */
export function settlementFacts(provider: Provider, strings: ProviderStrings): SettlementFact[] {
  const ordered = [...provider.settlements].sort((a, b) => compare(a, b, strings));

  return ordered.map((delay) => settlementFact(provider, delay, strings, contradicted(provider.settlements, delay)));
}

/**
 * Countries where two pages of the provider state delays that cannot both be true, in the page
 * language; an empty name stands for statements that name no country.
 */
export function disputedCountries(provider: Provider, strings: ProviderStrings): string[] {
  const disputed = provider.settlements.filter((delay) => contradicted(provider.settlements, delay));
  const names = disputed.map((delay) => (delay.country === undefined ? '' : countryName(strings.locale, delay.country)));

  return [...new Set(names)].sort((a, b) => a.localeCompare(b, strings.locale));
}

function compare(a: Settlement, b: Settlement, strings: ProviderStrings): number {
  const country = (delay: Settlement): string => (delay.country === undefined ? '' : countryName(strings.locale, delay.country));
  const byCountry = country(a).localeCompare(country(b), strings.locale);
  const byAccount = SETTLEMENT_DESTINATIONS.indexOf(a.destination) - SETTLEMENT_DESTINATIONS.indexOf(b.destination);

  if (byCountry !== 0) return byCountry;
  if (byAccount !== 0) return byAccount;

  return a.source.localeCompare(b.source);
}

/**
 * Another statement about the same situation gives a delay that cannot overlap with this one.
 * A statement naming no country is read as general and compared with no country-specific one.
 */
function contradicted(all: readonly Settlement[], delay: Settlement): boolean {
  return all.some((other) => other !== delay && sameSituation(other, delay) && !overlaps(span(other), span(delay)));
}

/** Same country, same trigger when both say one, and the same account or one statement that names none. */
function sameSituation(a: Settlement, b: Settlement): boolean {
  const accounts = a.destination === b.destination || a.destination === 'any' || b.destination === 'any';
  const triggers = a.trigger === undefined || b.trigger === undefined || a.trigger === b.trigger;

  return a.country === b.country && accounts && triggers;
}

/**
 * Shortest and longest wait in minutes a statement allows. Business days may span weekends;
 * working hours have no stated length per day, so their longest wait is open.
 */
function span(delay: Settlement): [number, number] {
  const { min, max } = delay;

  switch (delay.unit) {
    case 'minutes':
      return [min, max];
    case 'hours':
      return [min * HOUR, max * HOUR];
    case 'days':
      return [min * DAY, max * DAY];
    case 'business_days':
      return [min * DAY, (max + WEEKEND_DAYS * Math.ceil(max / WORKING_DAYS)) * DAY];
    case 'business_hours':
      return [min * HOUR, Number.POSITIVE_INFINITY];
  }
}

function overlaps([lowA, highA]: [number, number], [lowB, highB]: [number, number]): boolean {
  return lowA <= highB && lowB <= highA;
}

function settlementFact(provider: Provider, delay: Settlement, strings: ProviderStrings, disputed: boolean): SettlementFact {
  const { settlements } = strings;
  const destination = settlements.destinations[delay.destination];
  const country = delay.country === undefined ? undefined : countryName(strings.locale, delay.country);
  const label = country === undefined ? destination : delay.destination === 'any' ? country : `${country} · ${settlements.destinationsAfterCountry[delay.destination]}`;
  const page = provider.sources[delay.source]?.url;
  const parts = settlements.delay(delay.min, delay.max, delay.unit);

  const tags = [
    delay.trigger === undefined ? undefined : settlements.triggers[delay.trigger],
    delay.conditional === true ? settlements.conditional : undefined,
    disputed && page !== undefined ? settlements.per(sourceLabel(page)) : undefined,
  ].filter((part): part is string => part !== undefined);

  const fact: SettlementFact = { label, value: delayText(parts), pill: delay.max === 0 && delay.conditional !== true ? 'fast' : 'plain', source: delay.source, country: delay.country, destination, delay: parts, tags };

  return delay.note === undefined ? fact : { ...fact, note: dataText(strings.locale, delay.note) };
}

/** The three parts of a delay as one phrase. */
function delayText({ lead, figure, unit }: DelayParts): string {
  return [lead, figure, unit].filter((part) => part !== '').join(' ');
}
