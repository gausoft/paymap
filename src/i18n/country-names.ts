import type { Locale } from './locales';

/** One formatter per language, built on first use. */
const formatters = new Map<Locale, Intl.DisplayNames>();

/**
 * The name of a country in the page language, from the standard Unicode data the
 * runtime ships ("CI" gives "Côte d'Ivoire", "BJ" gives "Bénin" in French, "Benin" in
 * English). A new language needs no list of its own. Unknown codes come back as given.
 */
export function countryName(locale: Locale, code: string): string {
  return formatter(locale).of(code) ?? code;
}

function formatter(locale: Locale): Intl.DisplayNames {
  const known = formatters.get(locale);
  if (known !== undefined) return known;

  const created = new Intl.DisplayNames([locale], { type: 'region', fallback: 'code' });
  formatters.set(locale, created);

  return created;
}
