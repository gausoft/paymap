import { findServices } from '../engine';
import { QUESTION_ORDER, isSettled } from '../questions';
import type { AssistantPath, Criteria, QuestionId } from '../types';
import type { AskView, RenderContext } from './chat-types';
import { optionsFor } from './options';

/** Where the conversation stands when a question is asked. */
interface Progress {
  readonly criteria: Criteria;
  readonly asked: readonly QuestionId[];
  readonly question: QuestionId;
}

/** A question as it will be drawn: its choices, its place among those left, its buttons. */
export function questionView(context: RenderContext, path: AssistantPath, { criteria, asked, question }: Progress): AskView {
  const { t, payload } = context;
  const remaining = QUESTION_ORDER[path].filter((id) => !asked.includes(id) && !isSettled(id, criteria)).length;
  const last = remaining === 1;

  return {
    question,
    options: optionsFor(context, question, criteria),
    multiple: question === 'methods',
    index: asked.length + 1,
    total: asked.length + remaining,
    confirm: last ? t.showAnswer(findServices(payload.services, criteria).candidates) : t.confirm(0),
    skip: question === 'country' ? '' : last ? t.showAnyway : t.skip,
  };
}
