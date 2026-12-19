import type { AssistantPath, ConditionId, Criteria, QuestionId } from './types';

/**
 * Questions in the order they are asked: the ones that leave out the most services first. Country,
 * methods and the profile decide who is in, the amount prices the answer, the rest ranks.
 */
export const QUESTION_ORDER: Readonly<Record<AssistantPath, readonly QuestionId[]>> = {
  seller: ['country', 'methods', 'amount', 'profile', 'sandbox'],
  developer: ['country', 'methods', 'profile', 'sandbox', 'public_docs', 'signed_webhook', 'official_sdk'],
};

/** The condition a question settles, when it settles one. */
const SETTLES: Readonly<Partial<Record<QuestionId, ConditionId>>> = {
  profile: 'individuals',
  sandbox: 'sandbox',
  automatic_settlement: 'automatic_settlement',
  public_docs: 'public_docs',
  signed_webhook: 'signed_webhook',
  official_sdk: 'official_sdk',
};

/**
 * The next question to ask, or `null` when the answer can be shown. A question is skipped once
 * asked (answered or passed) or when the message already settled it.
 */
export function nextQuestion(path: AssistantPath, criteria: Criteria, asked: readonly QuestionId[]): QuestionId | null {
  return QUESTION_ORDER[path].find((id) => !asked.includes(id) && !isSettled(id, criteria)) ?? null;
}

/** Whether what is known already answers a question. */
export function isSettled(id: QuestionId, criteria: Criteria): boolean {
  if (id === 'country') return criteria.country !== null;
  if (id === 'methods') return criteria.methods.length > 0;
  if (id === 'amount') return criteria.amount !== null;

  const condition = SETTLES[id];

  return condition !== undefined && criteria.wanted.includes(condition);
}
