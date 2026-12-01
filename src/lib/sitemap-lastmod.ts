import type { Provider } from '../schema/provider';

/** Pages that list every published provider, so they change when any record does. */
const LIST_PAGES = ['', '/providers', '/countries'] as const;

/** Latest date written in a record: its verification and the observation of each of its sources. Empty when it has none. */
export function recordDate(provider: Provider): string {
  const dates = [provider.verified_at, ...Object.values(provider.sources).map((source) => source.observed_at)];

  return dates.filter((date): date is string => date !== undefined).reduce((latest, date) => (date > latest ? date : latest), '');
}

/** Date to publish as `lastmod` for each site address, taken from record dates only, never from the build time. */
export function lastmodByUrl(site: string, locales: readonly string[], providers: readonly Provider[]): Map<string, string> {
  const dates = new Map<string, string>();

  for (const locale of locales) {
    for (const provider of providers) {
      const date = recordDate(provider);

      if (date !== '') {
        dates.set(`${site}/${locale}/providers/${provider.slug}`, date);
      }
    }

    const latest = providers.map(recordDate).reduce((a, b) => (a > b ? a : b), '');

    if (latest !== '') {
      for (const path of LIST_PAGES) {
        dates.set(`${site}/${locale}${path}`, latest);
      }
    }
  }

  return dates;
}
