import type { HeroProvider } from '../../lib/hero-types';
import { compact } from '../../search/parse-query';

/** Shortest name that may stand for a longer one: "M-Pesa" for "M-Pesa Daraja". */
const PREFIX_MIN = 5;

export interface NamedServices {
  readonly found: readonly HeroProvider[];
  /** Names with no sheet, as written. */
  readonly unknown: readonly string[];
}

/** The sheets of the services named in a message, however they were spelled. */
export function namedServices(names: readonly string[], providers: readonly HeroProvider[]): NamedServices {
  const found: HeroProvider[] = [];
  const unknown: string[] = [];

  for (const name of names) {
    const provider = sheetFor(compact(name), providers);

    if (provider === undefined) unknown.push(name);
    else if (!found.includes(provider)) found.push(provider);
  }

  return { found, unknown };
}

function sheetFor(written: string, providers: readonly HeroProvider[]): HeroProvider | undefined {
  const exact = providers.find((entry) => compact(entry.name) === written || compact(entry.slug) === written);

  if (exact !== undefined || written.length < PREFIX_MIN) return exact;

  const longer = providers.filter((entry) => compact(entry.name).startsWith(written));

  return longer.length === 1 ? longer[0] : undefined;
}
