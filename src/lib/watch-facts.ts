import type { Vocabulary } from './watch-facts-types';

/** Version of the rules below. Any change to what is extracted raises it, so old snapshots re-baseline silently. */
export const EXTRACTOR_VERSION = 1;

const SEPARATOR = String.raw`[   ]`;
/** `25 000`, `1.500,50`, `2,9`, `100`: grouped thousands, then an optional decimal part. */
const NUMBER = String.raw`(?:\d{1,3}(?:[   .,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d+)?)`;
const GROUPED_NUMBER = /^(\d{1,3}(?:[   .,]\d{3})+)(?:[.,](\d{1,2}))?$/;

/** The many ways West and Central Africa write the CFA franc; all recorded as `FCFA`. */
const CFA_FORMS = String.raw`F\.?[   ]?CFA|CFA|F(?![\p{L}\d])`;
const SYMBOLS: Record<string, string> = { '€': 'EUR', $: 'USD', '₦': 'NGN', '₵': 'GHS', 'GH₵': 'GHS' };

/** Script and style text that leaked into the page (`flex: 1 1 0%`, escaped JSON) states nothing to a reader. */
const CODE_LIKE = /[{}]|\\"/;

/** What a page states that a reader would act on: rates, amounts, the countries and methods it names. */
export type FactExtractor = (text: string) => string[];

interface NameMatcher {
  label: string;
  pattern: RegExp;
}

/** Builds the extractor for a vocabulary. Facts are short, sorted and free of page text. */
export function createFactExtractor(vocabulary: Vocabulary): FactExtractor {
  const codes = vocabulary.currencies.length === 0 ? '(?!)' : vocabulary.currencies.map(escape).join('|');
  const symbols = ['GH₵', '₵', '€', '\\$', '₦'].join('|');
  const percent = new RegExp(String.raw`(?<![\d.,])(${NUMBER})${SEPARATOR}?%`, 'gu');
  const suffixed = new RegExp(String.raw`(?<![\d.,])(${NUMBER})${SEPARATOR}?(${CFA_FORMS}|${symbols}|${codes})(?![\p{L}\d])`, 'gu');
  const prefixed = new RegExp(String.raw`(?<![\p{L}\d])(${symbols}|${codes})${SEPARATOR}?(${NUMBER})(?!\d)`, 'gu');
  const names = nameMatchers(vocabulary);

  return (text) => {
    const clean = text.normalize('NFC').replaceAll('’', "'");
    const facts = new Set<string>();

    // Line by line, with bounded repetitions: a hostile page cannot make a pattern backtrack over the whole text.
    for (const line of clean.split('\n')) {
      if (CODE_LIKE.test(line)) continue;

      for (const match of line.matchAll(percent)) facts.add(`${plain(match[1] ?? '')} %`);
      for (const match of line.matchAll(suffixed)) facts.add(`${plain(match[1] ?? '')} ${currency(match[2] ?? '')}`);
      for (const match of line.matchAll(prefixed)) facts.add(`${plain(match[2] ?? '')} ${currency(match[1] ?? '')}`);
    }

    for (const label of namesIn(clean, names)) facts.add(label);

    return [...facts].sort();
  };
}

/** `25 000` and `25.000` become `25000`, `2,90` becomes `2.9`. */
function plain(raw: string): string {
  const grouped = GROUPED_NUMBER.exec(raw);
  const value = grouped === null ? raw.replace(',', '.') : `${(grouped[1] ?? '').replace(/\D/g, '')}${grouped[2] === undefined ? '' : `.${grouped[2]}`}`;

  return value.includes('.') ? value.replace(/\.?0+$/, '') : value;
}

function currency(raw: string): string {
  if (/CFA/.test(raw) || raw === 'F') return 'FCFA';

  return SYMBOLS[raw] ?? raw;
}

/** Longest names first, so "Guinea" is not read inside "Equatorial Guinea". */
function nameMatchers(vocabulary: Vocabulary): NameMatcher[] {
  const entries = [...vocabulary.countries, ...vocabulary.methods].flatMap(({ label, names }) => names.map((name) => ({ label, name: name.replaceAll('’', "'") })));

  return entries
    .sort((a, b) => b.name.length - a.name.length)
    .map(({ label, name }) => ({ label, pattern: new RegExp(String.raw`(?<![\p{L}\p{N}])${escape(name)}(?![\p{L}\p{N}])`, 'giu') }));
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
