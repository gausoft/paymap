import { DATA_FR } from './data-fr';
import type { Locale } from './locales';

/**
 * Free text from provider data in a locale. Data is written in English; a text without a French version stays in English.
 * It reads every data file, which only the site build can do: the contributions service imports `translate.ts` alone.
 */
export function dataText(locale: Locale, text: string): string {
  return locale === 'fr' && Object.hasOwn(DATA_FR, text) ? (DATA_FR[text] ?? text) : text;
}
