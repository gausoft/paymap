import type { Provider } from '../schema/provider';

/** A country with at least one verified provider. */
export interface ActiveCountry {
  code: string;
  providers: number;
}

/** Countries covered by the given providers, most covered first, then by code. */
export function activeCountries(providers: readonly Provider[]): ActiveCountry[] {
  const counts = new Map<string, number>();

  for (const provider of providers) {
    for (const code of new Set(provider.coverage.map((entry) => entry.country))) {
      counts.set(code, (counts.get(code) ?? 0) + 1);
    }
  }

  return [...counts]
    .map(([code, count]) => ({ code, providers: count }))
    .sort((a, b) => b.providers - a.providers || a.code.localeCompare(b.code));
}
