import { MAX_TERM_LENGTH, MIN_TERM_LENGTH, SEARCH_PAUSE_MS } from './analytics-config';
import type { EventData, SearchPlace } from './analytics-types';

/** A run of digits long enough to be a phone or account number. */
const MANY_DIGITS = /\d{6,}|\d(?:[\s.-]?\d){7,}/;

let pause: ReturnType<typeof setTimeout> | undefined;
let lastTerm = '';

/** Sends one event, and does nothing when the counter is not loaded. */
export function track(name: string, data?: EventData): void {
  window.umami?.track(name, data);
}

/**
 * What a typed query is kept as: lower case, one space between words, cut short.
 * Anything that looks personal (an address, a long number) is dropped, never sent.
 */
export function cleanTerm(text: string): string | null {
  const term = text.toLowerCase().replace(/\s+/g, ' ').trim().slice(0, MAX_TERM_LENGTH);

  if (term.length < MIN_TERM_LENGTH || term.includes('@') || MANY_DIGITS.test(term)) return null;

  return term;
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
