import type { GlossaryEntry } from './glossary-types';
import { normalise } from './search-match';

/** Words of a question that say nothing about the term asked for, in both languages. */
const IGNORED = new Set(
  'a an and are can do does for how i in is it mean means of on or the to what whats which au aux avec ce c cest comment d dans de des du en est et il j je l la le les ma mes mon pour qu que quel quelle quest quoi s se ses ta un une veut dire signifie'.split(' '),
);

/** Shortest word a typo is accepted in: below, one letter changes too much. */
const TYPO_MIN_LENGTH = 5;

/**
 * Ids of the terms a text asks for. Names come first: the definitions are read only when no
 * name matches, and typos are accepted only when nothing else does. An empty text keeps every term.
 */
export function searchGlossary(entries: readonly GlossaryEntry[], text: string): string[] {
  const words = queryWords(text);

  if (words.length === 0) return entries.map((entry) => entry.id);

  const passes: Array<(entry: GlossaryEntry) => boolean> = [
    (entry) => words.every((word) => startsAny(tokens(entry.names), word)),
    (entry) => words.every((word) => startsAny(tokens(`${entry.names} ${entry.body}`), word)),
    (entry) => words.every((word) => startsAny(tokens(entry.names), word) || nearAny(tokens(entry.names), word)),
  ];

  for (const pass of passes) {
    const found = entries.filter(pass);

    if (found.length > 0) return found.map((entry) => entry.id);
  }

  return [];
}

/** Text as the search reads it: no case, accent or punctuation. */
export function searchable(text: string): string {
  return tokens(normalise(text)).join(' ');
}

/** The words that carry the question; all of them when the text only holds small words. */
function queryWords(text: string): string[] {
  const words = tokens(normalise(text));
  const telling = words.filter((word) => !IGNORED.has(word));

  return telling.length > 0 ? telling : words;
}

function tokens(text: string): string[] {
  return text.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function startsAny(terms: readonly string[], word: string): boolean {
  return terms.some((term) => term.startsWith(word));
}

function nearAny(terms: readonly string[], word: string): boolean {
  return word.length >= TYPO_MIN_LENGTH && terms.some((term) => term.length >= TYPO_MIN_LENGTH && isOneEditAway(term, word));
}

/** Whether one added, missing, changed or swapped letter turns one word into the other. */
export function isOneEditAway(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;

  const start = commonPrefix(a, b);
  const restA = a.slice(start);
  const restB = b.slice(start);

  if (a.length !== b.length) return restA.slice(1) === restB || restA === restB.slice(1);

  const swapped = restA.length > 1 && restA[0] === restB[1] && restA[1] === restB[0] && restA.slice(2) === restB.slice(2);

  return swapped || restA.slice(1) === restB.slice(1);
}

function commonPrefix(a: string, b: string): number {
  let i = 0;

  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;

  return i;
}
