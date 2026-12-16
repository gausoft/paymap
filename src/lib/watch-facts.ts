import type { FactExtractor, NameMatcher, Vocabulary } from './watch-facts-types';

/** Version of the rules below. Any change to what is extracted raises it, so old snapshots re-baseline silently. */
export const EXTRACTOR_VERSION = 2;

/** A page with more facts than this is not a pricing page; it is refused, not recorded. */
export const MAX_FACTS = 500;

/** Longest stretch of text a pattern runs on. Longer lines are cut into pieces of this size. */
const MAX_SEGMENT_CHARS = 2_000;
const MAX_BRACE_NESTING = 4;

const SEPARATOR = String.raw`[   ]`;
/** `25 000`, `1.500,50`, `2,9`, `100`. At most five groups of thousands: a longer run is not an amount. */
const NUMBER = String.raw`(?:\d{1,3}(?:[   .,]\d{3}){1,4}(?:[.,]\d{1,2})?|\d{1,15}(?:[.,]\d{1,9})?)`;
const GROUPED_NUMBER = /^(\d{1,3}(?:[   .,]\d{3}){1,4})(?:[.,](\d{1,2}))?$/;
/** A rate never has a thousands separator: `1.250 %` is one and a quarter percent. */
const RATE = String.raw`\d{1,6}(?:[.,]\d{1,9})?`;

/** The ways the CFA franc is written, in any case ("fcfa", "francs CFA", "CFA francs"), and a bare `F` after an amount. */
const CFA_FORMS = String.raw`[Ff]rancs?${SEPARATOR}?[Cc][Ff][Aa]|CFA${SEPARATOR}francs?|[Ff]\.?${SEPARATOR}?[Cc][Ff][Aa]|[Cc][Ff][Aa]|F(?![\p{L}\d])`;
/** Before an amount: "CFA 25,000", "FCFA 25 000", "F CFA 25 000", "CFA francs 25,000". No bare `F`: it is no prefix. */
const CFA_PREFIXES = String.raw`[Ff]rancs?${SEPARATOR}?[Cc][Ff][Aa]|CFA${SEPARATOR}francs?|[Ff]\.?${SEPARATOR}?[Cc][Ff][Aa]|[Cc][Ff][Aa]`;
const SYMBOLS: Record<string, string> = { '€': 'EUR', $: 'USD', '₦': 'NGN', '₵': 'GHS', 'GH₵': 'GHS' };

/**
 * Builds the extractor for a vocabulary. Facts are short, sorted and free of page text.
 * Every pattern is bounded and runs on pieces of at most 2 000 characters: a hostile page cannot make one backtrack for long.
 */
export function createFactExtractor(vocabulary: Vocabulary): FactExtractor {
  const codes = vocabulary.currencies.length === 0 ? '(?!)' : vocabulary.currencies.map(escape).join('|');
  const symbols = ['GH₵', '₵', '€', '\\$', '₦'].join('|');
  const percent = new RegExp(String.raw`(?<![\d.,])(${RATE})${SEPARATOR}?%`, 'gu');
  const suffixed = new RegExp(String.raw`(?<![\d.,])(${NUMBER})${SEPARATOR}?(${CFA_FORMS}|${symbols}|${codes})(?![\p{L}\d])`, 'gu');
  const prefixed = new RegExp(String.raw`(?<![\p{L}\d])(${CFA_PREFIXES}|${symbols}|${codes})${SEPARATOR}?(${NUMBER})(?!\d)`, 'gu');
  const names = nameMatchers(vocabulary);

  return (text) => {
    const lines = text.normalize('NFC').replaceAll('’', "'").split('\n').map(withoutCode);
    const facts = new Set<string>();

    for (const piece of lines.flatMap(segments)) {
      for (const match of piece.matchAll(percent)) facts.add(`${plainRate(match[1] ?? '')} %`);
      for (const match of piece.matchAll(suffixed)) facts.add(`${plain(match[1] ?? '')} ${currency(match[2] ?? '')}`);
      for (const match of piece.matchAll(prefixed)) facts.add(`${plain(match[2] ?? '')} ${currency(match[1] ?? '')}`);
    }

    for (const label of namesIn(lines.join('\n'), names)) facts.add(label);

    return [...facts].sort();
  };
}

/**
 * Script and style text sometimes leaks into a page (`flex: 1 1 0%`, escaped JSON). Only that part is dropped:
 * what sits between braces, and the words that carry an escaped quote. The rest of the line stays.
 */
function withoutCode(line: string): string {
  let text = line;

  for (let pass = 0; pass < MAX_BRACE_NESTING && text.includes('{'); pass++) text = text.replace(/\{[^{}]*\}/g, ' ');

  if (text.includes('\\"')) text = text.split(' ').filter((word) => !word.includes('\\"')).join(' ');

  return text.replace(/[{}]/g, ' ');
}

/** A line is cut at a space, or anywhere when it has none, into pieces a pattern can scan in bounded time. */
function segments(line: string): string[] {
  if (line.length <= MAX_SEGMENT_CHARS) return [line];

  const pieces: string[] = [];
  let start = 0;

  while (start < line.length) {
    let end = Math.min(start + MAX_SEGMENT_CHARS, line.length);
    const space = end < line.length ? line.lastIndexOf(' ', end) : -1;

    if (space > start) end = space;

    pieces.push(line.slice(start, end));
    start = end;
  }

  return pieces;
}

/** `25 000` and `25.000` become `25000`, `2,90` becomes `2.9`. */
function plain(raw: string): string {
  const grouped = GROUPED_NUMBER.exec(raw);
  const value = grouped === null ? raw.replace(',', '.') : `${(grouped[1] ?? '').replace(/\D/g, '')}${grouped[2] === undefined ? '' : `.${grouped[2]}`}`;

  return trimZeros(value);
}

function plainRate(raw: string): string {
  return trimZeros(raw.replace(',', '.'));
}

function trimZeros(value: string): string {
  return value.includes('.') ? value.replace(/\.?0+$/, '') : value;
}

/**
 * Every form of the CFA franc, XOF and XAF included, is recorded as `CFA`. The two CFA francs are different
 * currencies, but a page that says "XOF" on Monday and "F CFA" on Thursday has not changed its price, and a
 * change detector must not tell the two apart. The distinction belongs in the data sheets, which carry the code.
 */
function currency(raw: string): string {
  if (raw === 'XOF' || raw === 'XAF' || raw === 'F' || /cfa/i.test(raw)) return 'CFA';

  return SYMBOLS[raw] ?? raw;
}

/**
 * Longest names first, so "Guinea" is not read inside "Equatorial Guinea". A name matches as written or in capitals
 * (a heading), never in lower case: "wave", "orange" or "free" in a sentence are not the wallets of that name.
 */
function nameMatchers(vocabulary: Vocabulary): NameMatcher[] {
  const entries = [...vocabulary.countries, ...vocabulary.methods].flatMap(({ label, names, anyCase }) =>
    names.map((name) => ({ label, name: name.replaceAll('’', "'"), anyCase: anyCase === true })),
  );

  return entries
    .sort((a, b) => b.name.length - a.name.length)
    .map(({ label, name, anyCase }) => {
      const forms = [...new Set([name, name.toUpperCase()])].map(escape).join('|');

      return { label, pattern: new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${forms})(?![\p{L}\p{N}])`, anyCase ? 'giu' : 'gu') };
    });
}

/** Labels of the names found; each match is blanked so a shorter name cannot match inside it. */
function namesIn(text: string, matchers: NameMatcher[]): string[] {
  let rest = text;
  const found: string[] = [];

  for (const { label, pattern } of matchers) {
    if (!pattern.test(rest)) continue;

    pattern.lastIndex = 0;
    found.push(label);
    rest = rest.replace(pattern, ' ');
  }

  return found;
}

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
