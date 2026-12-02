import { countryName } from '../i18n/country-names';
import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/translate';
import { SETTLEMENT_DESTINATIONS } from '../schema/constants';
import type { Provider } from '../schema/provider';
import { sourceLabel } from './site-sources';
import type { Fact } from './site-types';

type Settlement = Provider['settlements'][number];

/** Minutes in each calendar unit, so `1 day` and `24 hours` read as the same delay. Business days stay apart. */
const MINUTES: Readonly<Record<Settlement['unit'], number | undefined>> = { minutes: 1, hours: 60, days: 1440, business_days: undefined };

/**
 * One row per stated settlement delay, grouped by country then by account, in the schema order.
 * When two statements about the same account disagree, each row names its page, so the visitor
 * sees every statement instead of one picked for them; `disputedCountries` says it once above.
 */
export function settlementFacts(provider: Provider, strings: ProviderStrings): Fact[] {
  const ordered = [...provider.settlements].sort((a, b) => sortKey(a, strings).localeCompare(sortKey(b, strings)));

  return ordered.map((delay) => settlementFact(provider, delay, strings, contradicted(provider.settlements, delay)));
}

function sortKey(delay: Settlement, strings: ProviderStrings): string {
  const country = delay.country === undefined ? '' : countryName(strings.locale, delay.country);

  return `${country}|${SETTLEMENT_DESTINATIONS.indexOf(delay.destination)}|${delay.source}`;
}

/**
 * Countries where two pages of the provider state different delays, in the page language;
 * an empty name stands for statements that name no country.
 */
export function disputedCountries(provider: Provider, strings: ProviderStrings): string[] {
  const disputed = provider.settlements.filter((delay) => contradicted(provider.settlements, delay));
  const names = disputed.map((delay) => (delay.country === undefined ? '' : countryName(strings.locale, delay.country)));

  return [...new Set(names)].sort();
}

/** Another statement about the same account and country gives a different delay. */
function contradicted(all: readonly Settlement[], delay: Settlement): boolean {
  return all.some((other) => other !== delay && sameAccount(other, delay) && !sameDelay(other, delay));
}

/** Same country, and the same account or one statement that names none. */
function sameAccount(a: Settlement, b: Settlement): boolean {
  const destinations = a.destination === b.destination || a.destination === 'any' || b.destination === 'any';

  return a.country === b.country && destinations;
}

function sameDelay(a: Settlement, b: Settlement): boolean {
  const [scaleA, scaleB] = [MINUTES[a.unit], MINUTES[b.unit]];

  if (scaleA === undefined || scaleB === undefined) {
    return a.unit === b.unit && a.min === b.min && a.max === b.max;
  }

  return a.min * scaleA === b.min * scaleB && a.max * scaleA === b.max * scaleB;
}

function settlementFact(provider: Provider, delay: Settlement, strings: ProviderStrings, disputed: boolean): Fact {
  const { settlements } = strings;
  const destination = settlements.destinations[delay.destination];
  const country = delay.country === undefined ? undefined : countryName(strings.locale, delay.country);
  const label = country === undefined ? destination : delay.destination === 'any' ? country : `${country} · ${settlements.destinationsAfterCountry[delay.destination]}`;
  const page = provider.sources[delay.source]?.url;

  const notes = [
    delay.trigger === undefined ? undefined : settlements.triggers[delay.trigger],
    delay.note === undefined ? undefined : dataText(strings.locale, delay.note),
    disputed && page !== undefined ? settlements.per(sourceLabel(page)) : undefined,
  ].filter((part): part is string => part !== undefined);

  const fact: Fact = { label, value: settlements.delay(delay.min, delay.max, delay.unit), pill: 'plain', source: delay.source };

  return notes.length === 0 ? fact : { ...fact, note: notes.join(' · ') };
}
