import { createHash } from 'node:crypto';

/** Below this many characters a page is taken as rendered by script, not readable. */
export const MIN_READABLE_CHARS = 200;

const DROPPED_BLOCKS = /<(script|style|noscript|svg|head|nav|footer)\b[\s\S]*?<\/\1>/gi;
const COMMENTS = /<!--[\s\S]*?-->/g;
const LINE_BREAKING_TAGS = /<\/?(p|div|section|article|li|ul|ol|tr|td|th|table|h[1-6]|br|dt|dd)\b[^>]*>/gi;
/** A tag starts with a letter, a slash or a bang: "fees < 5 000 F" is text, not markup. */
const ANY_TAG = /<[/!]?[a-z][^>]*>/gi;

const ENTITIES: Record<string, string> = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&eacute;': 'é',
  '&egrave;': 'è',
  '&ecirc;': 'ê',
  '&agrave;': 'à',
  '&acirc;': 'â',
  '&ccedil;': 'ç',
  '&ocirc;': 'ô',
  '&ugrave;': 'ù',
  '&icirc;': 'î',
  '&euro;': '€',
  '&laquo;': '«',
  '&raquo;': '»',
  '&ndash;': '–',
  '&mdash;': '—',
  '&hellip;': '…',
};

/** Readable text of an HTML page, one block per line, without menus, scripts or markup. */
export function extractText(html: string): string {
  const stripped = html
    .replace(DROPPED_BLOCKS, '\n')
    .replace(COMMENTS, ' ')
    .replace(LINE_BREAKING_TAGS, '\n')
    .replace(ANY_TAG, ' ');

  const lines = decodeEntities(stripped)
    .split('\n')
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length > 0);

  return lines.join('\n');
}

function decodeEntities(text: string): string {
  return text.replace(/&(?:#\d+|#x[0-9a-f]+|[a-z]+);/gi, (entity) => ENTITIES[entity.toLowerCase()] ?? decodeNumeric(entity));
}

function decodeNumeric(entity: string): string {
  const match = /^&#(x?)([0-9a-f]+);$/i.exec(entity);

  if (match === null) return entity;

  const code = Number.parseInt(match[2] ?? '', match[1] ? 16 : 10);

  return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
}

/** Fingerprint of the readable text. */
export function hashText(text: string): string {
  return createHash('sha256').update(text).digest('hex');
}
