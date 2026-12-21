import type { Locale } from '../i18n/locales';
import { dataText } from '../i18n/data-text';
import { providerStrings } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import { shorten } from './shorten';

/** Longest description before the cut; search engines show about 155 to 160 characters. */
export const DESCRIPTION_MAX = 155;

/** Description of a provider sheet for search results and link previews, from its localized summary. */
export function providerDescription(locale: Locale, provider: Provider): string {
  if (provider.summary === undefined) {
    return providerStrings(locale).descriptionFallback(provider.name);
  }

  return shorten(dataText(locale, provider.summary), DESCRIPTION_MAX);
}
