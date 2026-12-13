import type { Locale } from '../../i18n/locales';

const HTML_ESCAPES: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Text safe to place in markup. */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

/** `07h11` in French, `07:11` in English. */
export function clockLabel(locale: Locale, at: Date): string {
  const hours = String(at.getHours()).padStart(2, '0');
  const minutes = String(at.getMinutes()).padStart(2, '0');

  return locale === 'fr' ? `${hours}h${minutes}` : `${hours}:${minutes}`;
}

/** `5 décembre 2026` from `2026-12-05`. */
export function longDate(numbers: string, day: string): string {
  const date = new Date(`${day}T12:00:00Z`);

  return new Intl.DateTimeFormat(numbers, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** `Wave, Orange Money et Djamo`. */
export function listLabel(numbers: string, items: readonly string[]): string {
  return new Intl.ListFormat(numbers, { style: 'long', type: 'conjunction' }).format(items);
}
