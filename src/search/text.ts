import { normalise } from '../lib/search-match';

/** A word of a query: as typed, without case or accent, and as compared. */
export interface Token {
  readonly raw: string;
  readonly plain: string;
  readonly word: string;
}

/** Words whose final -s is not a plural. */
const NOT_PLURAL: ReadonlySet<string> = new Set(['pays', 'sans']);

/** Words of a text as the search compares them: no case, accent or punctuation, plural -s dropped. */
export function tokens(text: string): Token[] {
  return text
    .split(/[^\p{L}\p{N}\p{M}]+/u)
    .filter(Boolean)
    .map((raw) => {
      const plain = normalise(raw);

      return { raw, plain, word: singular(plain) };
    });
}

/** A text as the search stores it. */
export function phrase(text: string): string {
  return tokens(text)
    .map(({ word }) => word)
    .join(' ');
}

/** "fees" and "fee" are one word; short words and -ss endings keep their last letter. */
function singular(word: string): string {
  return word.length > 3 && word.endsWith('s') && !word.endsWith('ss') && !NOT_PLURAL.has(word) ? word.slice(0, -1) : word;
}
