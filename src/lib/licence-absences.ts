import type { Provider } from '../schema/provider';
import type { RegisterSearch } from './site-types';

/**
 * One entry per register page and date, with every country looked up there: a register
 * covering several countries reads as one statement, two lists of one regulator as two.
 */
export function registerSearches(absences: Provider['not_found_in']): RegisterSearch[] {
  const searches = new Map<string, RegisterSearch>();

  for (const { regulator, country, checked_at, source } of absences) {
    const key = `${regulator} ${checked_at} ${source}`;
    const search = searches.get(key) ?? { regulator, checkedAt: checked_at, source, countries: [] };
    searches.set(key, search);

    if (country !== undefined && !search.countries.includes(country)) search.countries.push(country);
  }

  return [...searches.values()];
}
