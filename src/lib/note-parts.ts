import type { Locale } from '../i18n/locales';
import { formatDate } from './site-format';
import { sourceLabel } from './site-sources';
import type { NotePart } from './site-types';

/** A web address, or an ISO date standing alone. */
const TOKEN = /https?:\/\/[^\s<>"]+|\b\d{4}-\d{2}-\d{2}\b/g;

/** Punctuation that closes a sentence, never the end of an address. */
const TRAILING = /[.,;:!?\]]$/;

/** A note as the reader sees it: dates in the page's language, addresses as short links. */
export function noteParts(note: string, locale: Locale): NotePart[] {
  const parts: NotePart[] = [];
  let text = '';
  let last = 0;

  for (const match of note.matchAll(TOKEN)) {
    text += note.slice(last, match.index);
    last = match.index + match[0].length;

    if (!match[0].startsWith('http')) {
      text += isCalendarDate(match[0]) ? formatDate(match[0], locale) : match[0];
      continue;
    }

    const url = trimAddress(match[0]);
    const label = labelOf(url);
    last -= match[0].length - url.length;

    if (label === null) {
      text += url;
      continue;
    }

    if (text !== '') parts.push({ kind: 'text', text });
    parts.push({ kind: 'link', url, label });
    text = '';
  }

  text += note.slice(last);

  if (text !== '') parts.push({ kind: 'text', text });

  return parts;
}

/** `2026-02-30` is not a day: it stays as written rather than rolling over to March. */
function isCalendarDate(iso: string): boolean {
  const date = new Date(`${iso}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === iso;
}

/** Drops closing punctuation; a `)` goes only when the address opened none. */
function trimAddress(raw: string): string {
  let url = raw;

  for (;;) {
    if (TRAILING.test(url)) {
      url = url.slice(0, -1);
    } else if (url.endsWith(')') && url.split('(').length < url.split(')').length) {
      url = url.slice(0, -1);
    } else {
      return url;
    }
  }
}

/** The short label of an address, or null when it does not parse. */
function labelOf(url: string): string | null {
  try {
    return sourceLabel(url);
  } catch {
    return null;
  }
}
