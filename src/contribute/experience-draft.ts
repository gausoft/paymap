import { RATING_FIELDS } from './constants';
import type { Answers } from './types';
import { first } from './validate';

/** What an experience says about one service. Another service means another experience. */
const ABOUT_THE_SERVICE: readonly string[] = [...RATING_FIELDS, 'period', 'story', 'proof', 'linked', 'licence'];

/**
 * The service the address names replaces a draft about another one, and what was said about the first is dropped.
 * What the visitor said about themselves stays. An address naming no known service leaves the draft alone.
 */
export function adjustedExperienceDraft(draft: Answers, named: string | null, known: readonly string[]): Answers {
  if (named === null || !known.includes(named)) return draft;
  if (first(draft, 'service') === named) return draft;

  const cleared = Object.fromEntries(ABOUT_THE_SERVICE.map((field) => [field, []]));

  return { ...draft, ...cleared, service: [named] };
}
