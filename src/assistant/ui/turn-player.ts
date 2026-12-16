import type { ModelReading } from '../model-types';
import type { QuestionId } from '../types';
import type { ChoiceOption } from './chat-types';
import type { Turn } from './history-types';

/** What replaying a kept turn needs from the conversation. */
export interface Replayable {
  message(text: string, model: ModelReading | null): Promise<unknown>;
  waiting(): QuestionId | null;
  offered(question: QuestionId): readonly ChoiceOption[];
  skipped(): Promise<void>;
  chosen(options: readonly Pick<ChoiceOption, 'value' | 'label'>[]): Promise<void>;
}

/** A choice or a skip replays only on its own question, with the choices still offered today. */
export async function playTurn(turn: Turn, chat: Replayable): Promise<void> {
  if (turn.kind === 'message') {
    await chat.message(turn.text, turn.model ?? null);

    return;
  }

  if (chat.waiting() !== turn.question) return;
  if (turn.kind === 'skip') return chat.skipped();

  const still = chat.offered(turn.question).filter((option) => turn.values.includes(option.value));

  if (still.length > 0) await chat.chosen(still);
}
