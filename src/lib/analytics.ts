import { MAX_TERM_LENGTH, MAX_TERM_WORDS, MAX_WORD_LENGTH, MIN_TERM_LENGTH, SEARCH_PAUSE_MS } from './analytics-config';
import type { EventData, SearchPlace } from './analytics-types';

/** Digits in a typed query, from six up it could be a phone or account number, whatever separates them. */
const MAX_DIGITS = 5;

/** One long word mixing letters and digits: a reference, a key, a token. */
const LETTERS_AND_DIGITS = /(?=\S*\p{L})(?=\S*\p{Nd})\S{8,}/u;

let pause: ReturnType<typeof setTimeout> | undefined;
let lastTerm = '';

/** Sends one event, and does nothing when the counter is not loaded. */
export function track(name: string, data?: EventData): void {
  window.umami?.track(name, data);
}

/**
 * What a typed query is kept as: lower case, a few words, one space between them.
 * Anything that looks personal (an address, a link, a long number, a key) is dropped, never sent.
 */
export function cleanTerm(text: string): string | null {
  if (countDigits(text) > MAX_DIGITS) return null;

  const words = text.toLowerCase().split(/\s+/).filter((word) => word !== '').slice(0, MAX_TERM_WORDS);
  const term = words.join(' ').slice(0, MAX_TERM_LENGTH);

  if (term.length < MIN_TERM_LENGTH || looksPersonal(term) || words.some((word) => word.length > MAX_WORD_LENGTH)) return null;

  return term;
}

function countDigits(text: string): number {
  return text.replace(/[^\p{Nd}]/gu, '').length;
}

function looksPersonal(term: string): boolean {
  return term.includes('@') || term.includes('://') || LETTERS_AND_DIGITS.test(term);
}

/**
 * Counts a search once the visitor stops typing, so each keystroke does not become an event.
 * An empty answer is reported too, as the list of what the directory is missing.
 */
export function reportSearch(text: string, results: number, place: SearchPlace): void {
  clearTimeout(pause);

  const term = cleanTerm(text);
  if (term === null || term === lastTerm) return;

  pause = setTimeout(() => sendSearch(term, results, place), SEARCH_PAUSE_MS);
}

function sendSearch(term: string, results: number, place: SearchPlace): void {
  lastTerm = term;

  track('search', { term, results, place });
  if (results === 0) track('search_no_result', { term, place });
}
