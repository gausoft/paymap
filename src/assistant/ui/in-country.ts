import { COUNTRY_PAGE_EN } from '../../i18n/country-page-en';
import { COUNTRY_PAGE_FR } from '../../i18n/country-page-fr';
import type { Locale } from '../../i18n/locales';

/** The country after its preposition: "au Kenya", "in Kenya". */
export function inCountry(locale: Locale, code: string, name: string): string {
  return (locale === 'fr' ? COUNTRY_PAGE_FR : COUNTRY_PAGE_EN).inCountry(code, name);
}
