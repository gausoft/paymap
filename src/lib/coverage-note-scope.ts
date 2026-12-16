import { countryName } from '../i18n/country-names';
import type { ProviderStrings } from '../i18n/provider-types';
import type { NoteScope } from './site-types';

/**
 * What closes a coverage note found on several entries: it is said once, so it names the
 * countries it concerns, or says it concerns every country listed. A note on a single entry,
 * or a sheet of a single country, needs no such sentence.
 */
export function coverageNoteScope(scope: NoteScope | undefined, listed: number, strings: ProviderStrings): string {
  if (scope === undefined || scope.entries < 2 || listed < 2) {
    return '';
  }

  if (scope.countries.length === listed) {
    return strings.coverage.noteAllCountries;
  }

  return strings.coverage.noteCountries(scope.countries.map((code) => countryName(strings.locale, code)).join(', '));
}
