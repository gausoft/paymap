import type { Locale } from '../i18n/locales';

/** Today where the visitor is, such as `2026-12-03`. */
export function today(now: Date = new Date()): string {
  return [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())].join('-');
}

/** When a form was received: `3 décembre 2026 à 07h11`, `3 December 2026 at 07:11`. */
export function receivedAt(now: Date, locale: Locale): string {
  const [hours, minutes] = [pad(now.getHours()), pad(now.getMinutes())];
  const day = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);

  return locale === 'fr' ? `${day} à ${hours}h${minutes}` : `${day} at ${hours}:${minutes}`;
}

/** A day typed in a date field, as each language writes it: `01/12/2026`. */
export function shortDay(iso: string): string {
  return iso.split('-').reverse().join('/');
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}
