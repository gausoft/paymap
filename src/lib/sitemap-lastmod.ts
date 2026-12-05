import type { GlossaryGroup } from '../schema/glossary';
import type { Provider } from '../schema/provider';
import { countryPageCodes, countryPath } from './country-page';

/** Pages that list every published provider, so they change when any record does. */
const LIST_PAGES = ['', '/providers', '/countries'] as const;

/** Latest date written in a record: its verification and the observation of each of its sources. Empty when it has none. */
export function recordDate(provider: Provider): string {
  const dates = [provider.verified_at, ...Object.values(provider.sources).map((source) => source.observed_at)];

  return dates.filter((date): date is string => date !== undefined).reduce((latest, date) => (date > latest ? date : latest), '');
}

/** Date to publish as `lastmod` for each site address, taken from record dates only, never from the build time. */
export function lastmodByUrl(site: string, locales: readonly string[], providers: readonly Provider[], glossary: readonly GlossaryGroup[] = []): Map<string, string> {
  const dates = new Map<string, string>();

  for (const locale of locales) {
    for (const provider of providers) {
      const date = recordDate(provider);

      if (date !== '') {
        dates.set(`${site}/${locale}/providers/${provider.slug}`, date);
      }
    }

    for (const code of countryPageCodes(providers)) {
      const date = latestRecordDate(providers.filter((provider) => provider.coverage.some((entry) => entry.country === code)));

      if (date !== '') {
        dates.set(`${site}/${locale}${countryPath(code)}`, date);
      }
    }

    const glossaryDate = latestTermDate(glossary);

    if (glossaryDate !== '') {
      dates.set(`${site}/${locale}/glossary`, glossaryDate);
    }

    const latest = latestRecordDate(providers);

    if (latest !== '') {
      for (const path of LIST_PAGES) {
        dates.set(`${site}/${locale}${path}`, latest);
      }
    }
  }

  return dates;
}

function latestRecordDate(providers: readonly Provider[]): string {
  return providers.map(recordDate).reduce((a, b) => (a > b ? a : b), '');
}

/** Date of the last change to any term of the glossary. Empty when it has none. */
function latestTermDate(glossary: readonly GlossaryGroup[]): string {
  return glossary.flatMap((group) => group.terms.map((term) => term.updated_at)).reduce((a, b) => (a > b ? a : b), '');
}
