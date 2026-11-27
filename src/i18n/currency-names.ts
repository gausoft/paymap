import type { Locale } from './locales';

/** One formatter per language, built on first use. */
const formatters = new Map<Locale, Intl.DisplayNames>();

/** The name of a currency in the page language, from the Unicode data the runtime ships ("XOF" gives "franc CFA (BCEAO)"). */
export function currencyName(locale: Locale, code: string): string {
  return formatter(locale).of(code) ?? code;
}

function formatter(locale: Locale): Intl.DisplayNames {
  const known = formatters.get(locale);
  if (known !== undefined) return known;

  const created = new Intl.DisplayNames([locale], { type: 'currency', fallback: 'code' });
  formatters.set(locale, created);

  return created;
}
