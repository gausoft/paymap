import { quoteFee } from './fee-quote';
import type { FeeRow, HeroData, HeroMethod, HeroProvider, HeroState, HeroView, MethodSource } from './hero-types';
import { bestMatches, parseMethodKey } from './offer-match';
import type { MethodChoice } from './offer-types';

const FEE_ROWS = 4;

/** Providers the opening fee card should compare. */
const COMPARED = 2;

/** Profiles tried for the opening, the most open one first. */
const PROFILES = ['individual', 'company'] as const;

/**
 * Methods a visitor can pick in a country: those collected there by at least one provider,
 * in the order of the method list. A kind is offered on its own only when no brand of it is:
 * the list then names Wave or Visa, never a bare "Mobile money" or "Card" next to them.
 */
export function methodsIn(data: MethodSource, country: string): HeroMethod[] {
  const collected = data.methods.filter((method) => data.providers.some((provider) => provider.offers.includes(`${country}:${method.key}`)));
  const branded = new Set(collected.filter((method) => method.key !== method.kind).map((method) => method.kind));

  return collected.filter((method) => method.key !== method.kind || !branded.has(method.kind));
}

/** The methods of a country grouped by kind: one option group each. */
export function methodGroups(data: MethodSource, country: string): Array<{ kind: HeroMethod['kind']; label: string; methods: HeroMethod[] }> {
  const groups = new Map<string, HeroMethod[]>();

  for (const method of methodsIn(data, country)) groups.set(method.kind, [...(groups.get(method.kind) ?? []), method]);

  return [...groups].map(([kind, methods]) => ({ kind: kind as HeroMethod['kind'], label: data.kinds[kind as HeroMethod['kind']], methods }));
}

/** The methods kept when the country changes, each as `keptMethod` says, without repeats. */
export function keptMethods(data: HeroData, country: string, current: readonly string[]): string[] {
  return [...new Set(current.map((key) => keptMethod(data, country, key)))];
}

/**
 * The method kept when the country changes: the same one, else its kind or a brand of
 * that kind, else the first one offered.
 */
export function keptMethod(data: HeroData, country: string, current: string): string {
  const offered = methodsIn(data, country).map((method) => method.key);
  const kind = current.split('.')[0] ?? '';

  if (offered.includes(current)) return current;

  return offered.find((key) => key === kind || key.startsWith(`${kind}.`)) ?? offered[0] ?? current;
}

/**
 * What the picker shows: the providers taking every chosen method (else the most of them),
 * the featured one, and the cheapest fees for the first method chosen.
 */
export function heroView(data: HeroData, state: HeroState): HeroView {
  const methods = state.methods.map(parseMethodKey).filter((method): method is MethodChoice => method !== null);
  const method = methods[0];

  if (method === undefined) return { matches: [], answered: 0, featured: null, fees: [] };

  const wishes = methods.map((entry) => ({ country: state.country, method: entry }));
  const { matches, answered } = bestMatches(data.providers, wishes, state.profile);
  const currency = data.countries.find((country) => country.code === state.country)?.currency ?? '';
  const payment = { amount: state.amount, currency };

  const quoted = matches.map((provider) => {
    const quote = quoteFee(provider.fees, state.country, method, payment);

    return { provider, fee: quote?.fee ?? null, observed: quote?.observed ?? '' };
  });
  const fees = quoted
    .filter((row): row is FeeRow => row.fee !== null)
    .sort((a, b) => a.fee - b.fee || a.provider.name.localeCompare(b.provider.name))
    .slice(0, FEE_ROWS);

  return { matches, answered, featured: featured(quoted), fees };
}

/** Highest transparency score; a tie goes to the lower fee, a provider without a quote last, then by name. */
function featured(rows: ReadonlyArray<{ provider: HeroProvider; fee: number | null }>): HeroProvider | null {
  const ordered = [...rows].sort(
    (a, b) =>
      b.provider.score - a.provider.score ||
      (a.fee ?? Number.POSITIVE_INFINITY) - (b.fee ?? Number.POSITIVE_INFINITY) ||
      a.provider.name.localeCompare(b.provider.name),
  );

  return ordered[0]?.provider ?? null;
}

/**
 * The state shown before any choice: the preferred one when its fee card compares at least
 * two providers, otherwise the country, method and profile whose fee card lists the most, so the
 * picker opens on a comparison. A tie keeps the preferred country, then the first one found.
 */
export function initialState(data: Omit<HeroData, 'initial'>, preferred: HeroState): HeroState {
  const full = { ...data, initial: preferred };
  const priced = (state: HeroState): number => heroView(full, state).fees.length;

  if (priced(preferred) >= COMPARED) return preferred;

  let best = preferred;
  let most = priced(preferred);

  for (const country of data.countries) {
    for (const method of methodsIn(full, country.code)) {
      for (const profile of PROFILES) {
        const state = { ...preferred, country: country.code, methods: [method.key], profile };
        const count = priced(state);
        const wins = count > most || (count === most && count > 0 && country.code === preferred.country && best.country !== preferred.country);

        if (wins) {
          best = state;
          most = count;
        }
      }
    }
  }

  return best;
}
