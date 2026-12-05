/** Number words in French and English, with their value below a hundred. */
const UNITS: Readonly<Record<string, number>> = {
  zero: 0, zéro: 0, un: 1, une: 1, one: 1, deux: 2, two: 2, trois: 3, three: 3, quatre: 4, four: 4, cinq: 5, five: 5,
  six: 6, sept: 7, seven: 7, huit: 8, eight: 8, neuf: 9, nine: 9, dix: 10, ten: 10, onze: 11, eleven: 11, douze: 12, twelve: 12,
  treize: 13, thirteen: 13, quatorze: 14, fourteen: 14, quinze: 15, fifteen: 15, seize: 16, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  vingt: 20, vingts: 20, twenty: 20, trente: 30, thirty: 30, quarante: 40, forty: 40, cinquante: 50, fifty: 50,
  soixante: 60, sixty: 60, seventy: 70, eighty: 80, ninety: 90,
};

/** Words that multiply what comes before them. */
const SCALES: Readonly<Record<string, number>> = { cent: 100, cents: 100, hundred: 100, mille: 1000, thousand: 1000, million: 1_000_000, millions: 1_000_000 };

/** Words allowed inside a number, never at its ends: "vingt et un", "one hundred and fifty". */
const JOINERS: ReadonlySet<string> = new Set(['et', 'and']);

/** Words that stand for one only before a scale: "a thousand". */
const ARTICLES: ReadonlySet<string> = new Set(['a']);

const WORD = /[\p{L}]+/gu;

const DIGIT_BEFORE = /\d\s*$/u;

/**
 * The text with each number written in words turned into digits: "dix mille francs" reads
 * "10000 francs", "two thousand five hundred" reads "2500". A lone "un" or "one" stays a word:
 * it is an article far more often than an amount.
 */
export function withDigits(text: string): string {
  const words = [...text.matchAll(WORD)].map((match) => ({ word: match[0].toLowerCase(), start: match.index ?? 0, end: (match.index ?? 0) + match[0].length }));
  let result = '';
  let copied = 0;

  for (let i = 0; i < words.length; ) {
    const run = runAt(words.map(({ word }) => word), i);

    if (run === null) {
      i += 1;
      continue;
    }

    const first = words[i];
    const last = words[i + run.length - 1];
    if (first === undefined || last === undefined) break;

    // "10 mille" already reads as an amount: its scale belongs to the digits before it.
    if (first.word in SCALES && DIGIT_BEFORE.test(text.slice(0, first.start))) {
      i += run.length;
      continue;
    }

    result += text.slice(copied, first.start) + String(run.value);
    copied = last.end;
    i += run.length;
  }

  return result + text.slice(copied);
}

/** The number starting at word `from`, if any: its value and how many words it takes. */
function runAt(words: readonly string[], from: number): { value: number; length: number } | null {
  let length = 0;

  while (from + length < words.length) {
    const word = words[from + length] ?? '';
    const next = words[from + length + 1] ?? '';
    const isNumber = word in UNITS || word in SCALES || (ARTICLES.has(word) && next in SCALES);
    const isJoiner = length > 0 && JOINERS.has(word) && (next in UNITS || next in SCALES);

    if (!isNumber && !isJoiner) break;
    length += 1;
  }

  const run = words.slice(from, from + length);
  if (run.length === 0 || run.every((word) => UNITS[word] === 1 || ARTICLES.has(word))) return null;

  return { value: valueOf(run), length };
}

/** "quatre vingt dix" is 90, "deux mille cinq cents" is 2500, "a thousand" is 1000. */
function valueOf(run: readonly string[]): number {
  let total = 0;
  let current = 0;

  for (const word of run) {
    const unit = UNITS[word];
    const scale = SCALES[word];

    if (unit !== undefined) current = (word === 'vingt' || word === 'vingts') && current % 100 === 4 ? current - 4 + 80 : current + unit;
    else if (scale === 100) current = (current === 0 ? 1 : current) * 100;
    else if (scale !== undefined) {
      total += (current === 0 ? 1 : current) * scale;
      current = 0;
    }
  }

  return total + current;
}
