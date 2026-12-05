import { formatAmount } from '../../lib/hero-format';
import { findServices } from '../engine';
import type { Criteria } from '../types';
import type { RenderContext } from './chat-types';

/** What the assistant is about to do: read a message, take an answer, search after the payment methods, or answer. */
export type Work = 'message' | 'reply' | 'search' | 'answer';

/**
 * The lines shown while the assistant works. Each names something it really does with the
 * criteria known so far: the sheets of the country, the fees on the amount, the conditions.
 */
export function thinkingLines(context: RenderContext, criteria: Criteria, work: Work): string[] {
  const { t, payload } = context;
  const country = payload.display.countries.find((entry) => entry.code === criteria.country)?.name;
  const search = country === undefined ? [] : [t.thinking.search(country, findServices(payload.services, criteria).candidates)];

  if (work === 'message') return [t.thinking.read, ...search];
  if (work === 'reply') return [];
  if (work === 'search') return search;

  const amount = criteria.amount;
  const fees = amount === null ? [] : [t.thinking.fees(formatAmount(amount.amount, amount.currency, payload.numbers))];

  return [...search, ...fees, t.thinking.compare];
}
