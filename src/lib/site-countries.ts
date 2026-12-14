import type { Provider } from '../schema/provider';
import { offerCountries, offerKeys } from './offer-match';

/** A country where at least one verified provider collects. */
export interface ActiveCountry {
  code: string;
  /** Services that collect there with a known payment method: the ones its page lists. */
  providers: number;
}

/** Countries the given providers collect in, most covered first, then by code. */
export function activeCountries(providers: readonly Provider[]): ActiveCountry[] {
  const counts = new Map<string, number>();

  for (const provider of providers) {
    for (const code of offerCountries(offerKeys(provider))) {
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }

  return [...counts]
    .map(([code, count]) => ({ code, providers: count }))
    .sort((a, b) => b.providers - a.providers || a.code.localeCompare(b.code));
}
