import type { Pending, RenderContext } from './chat-types';
import { doneHtml } from './render-ask';

/** Takes the choices off a question: answered, it stays as a one-line reminder; otherwise it goes. */
export function closeQuestion(context: RenderContext, pending: Pending, answered: boolean): void {
  const block = pending.bubble.querySelector<HTMLElement>('[data-block]');

  if (!answered) block?.remove();
  else if (block !== null) block.outerHTML = doneHtml(context, pending.index, pending.question);
}
