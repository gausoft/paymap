import type { ProviderStrings } from '../i18n/provider-types';
import { regulatorName } from '../i18n/regulator-names';
import { registerName } from '../i18n/register-names';
import type { Provider } from '../schema/provider';
import { registerSearches } from './licence-absences';
import { formatDate } from './site-format';
import type { Lookups, RegisterRow, RegisterSearch } from './site-types';

/** One row per register consulted, in the order of the sheet. */
export function registerRows(provider: Provider, lookups: Lookups, strings: ProviderStrings): RegisterRow[] {
  return registerSearches(provider.not_found_in).map((search) => row(search, provider, lookups, strings));
}

function row(search: RegisterSearch, provider: Provider, lookups: Lookups, strings: ProviderStrings): RegisterRow {
  const url = provider.sources[search.source]?.url;

  if (url === undefined) {
    throw new Error(`${provider.slug}: unknown source "${search.source}"`);
  }

  return {
    regulator: regulatorName(strings.locale, lookups.regulators.get(search.regulator) ?? search.regulator),
    title: title(url, lookups, strings),
    zone: zone(search, lookups, strings),
    checkedAt: formatDate(search.checkedAt, strings.locale),
    url,
  };
}

/** The register's own title and publication day; a page that is no snapshot keeps its host, never the name of its file. */
function title(url: string, lookups: Lookups, strings: ProviderStrings): string {
  const register = lookups.registers.get(url);
  const pdf = new URL(url).pathname.toLowerCase().endsWith('.pdf') ? ' (PDF)' : '';

  if (register === undefined) {
    return `${new URL(url).hostname.replace(/^www\./, '')}${pdf}`;
  }

  return `${strings.licences.listed(registerName(strings.locale, register.name), formatDate(register.asOf, strings.locale))}${pdf}`;
}

/** The countries a search named, else the union every country of the regulator belongs to, else nothing to add. */
function zone(search: RegisterSearch, lookups: Lookups, strings: ProviderStrings): RegisterRow['zone'] {
  if (search.countries.length > 0) {
    return { kind: 'countries', codes: search.countries };
  }

  const unions = new Set((lookups.regulatorCountries.get(search.regulator) ?? []).map((code) => lookups.unions.get(code)));
  const [union] = unions;

  return unions.size === 1 && union !== undefined ? { kind: 'union', name: strings.licences.unions[union] } : null;
}
