import type { ProviderStrings } from '../i18n/provider-types';
import type { Provider } from '../schema/provider';
import type { FeeChip, FeeReach, FeeUniform } from './fee-sheet-types';
import { methodKey } from './offer-match';
import { bandText, limitText, rateText } from './site-format';

type Fee = Provider['fees'][number];

/** Fewest countries for which a repeated rate is worth saying once. */
const MIN_COUNTRIES = 2;

/**
 * The fees of one direction when they are uniform: the same facts on every line, in at least
 * two countries, and no private rate anywhere in the sheet (it must say where it comes from,
 * line by line). `null` when the detailed cards must stay: whatever differs is the information.
 * `countries` is in the order of the coverage, so the flags read like the cards.
 */
export function uniformFees(fees: Fee[], provider: Provider, countries: string[], strings: ProviderStrings): FeeUniform | null {
  const [first] = fees;

  if (first === undefined || countries.length < MIN_COUNTRIES || provider.fees.some((fee) => isPrivate(fee, provider))) {
    return null;
  }

  if (!fees.every((fee) => facts(fee) === facts(first) && fee.card_origin === undefined)) {
    return null;
  }

  const limits = [bandText(first, strings), limitText(first, strings)].filter((part) => part !== '').join(', ');

  return { rate: rateText(first, strings), limits, methods: methodsByReach(fees, countries, provider, strings) };
}

/** What a fee says besides where and how it is paid: two fees with the same facts read the same. */
function facts(fee: Fee): string {
  const { country: _country, method: _method, source: _source, ...rest } = fee;

  return JSON.stringify(Object.entries(rest).sort(([a], [b]) => a.localeCompare(b)));
}

/** A rate read from a merchant account rather than published. */
function isPrivate(fee: Fee, provider: Provider): boolean {
  return provider.sources[fee.source]?.kind === 'integrator_evidence';
}

/** Each method with its countries, widest reach first; a tie keeps the data order. */
function methodsByReach(fees: Fee[], countries: string[], provider: Provider, strings: ProviderStrings): FeeReach[] {
  const byMethod = new Map<string, { method: Fee['method']; codes: Set<string> }>();

  for (const fee of fees) {
    const entry = byMethod.get(methodKey(fee.method)) ?? { method: fee.method, codes: new Set<string>() };
    byMethod.set(methodKey(fee.method), entry);
    entry.codes.add(fee.country);
  }

  const ownAlone = [...byMethod.values()].filter(({ method }) => method.brand === provider.slug).length === 1;

  return [...byMethod.values()]
    .map(({ method, codes }) => ({ chip: chipOf(method, ownAlone && method.brand === provider.slug, strings), countries: countries.filter((code) => codes.has(code)), everywhere: codes.size === countries.length }))
    .sort((a, b) => b.countries.length - a.countries.length);
}

/** A card without brand is named `Card`; the provider own brand goes without a chip when it names a single method. */
function chipOf(method: Fee['method'], own: boolean, strings: ProviderStrings): FeeChip | null {
  if (own) return null;

  return method.kind === 'card' && method.brand === undefined ? { kind: 'card', label: strings.methods.card } : { kind: 'method', method };
}
