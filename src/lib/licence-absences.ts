import type { Provider } from '../schema/provider';
import type { RegisterSearch } from './site-types';

/**
 * One entry per register and date, with every country looked up there: several lists of one
 * register, or one register covering several countries, read as a single statement.
 */
export function registerSearches(absences: Provider['not_found_in']): RegisterSearch[] {
  const searches = new Map<string, RegisterSearch>();

  for (const { regulator, country, checked_at } of absences) {
    const key = `${regulator} ${checked_at}`;
    const search = searches.get(key) ?? { regulator, checkedAt: checked_at, countries: [] };
    searches.set(key, search);

    if (country !== undefined && !search.countries.includes(country)) search.countries.push(country);
  }

  return [...searches.values()];
}
