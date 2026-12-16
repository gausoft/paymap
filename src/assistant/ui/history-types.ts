import type { ModelReading } from '../model-types';
import type { QuestionId } from '../types';

/**
 * What a visitor did in a conversation, in order. Only the visitor's side is kept: replaying it
 * through the engine rebuilds the assistant's side with the sheets of the day.
 */
export type Turn =
  // `model` is what the model read then, so that a replay never asks it again.
  | { readonly kind: 'message'; readonly text: string; readonly at: number; readonly model?: ModelReading }
  | { readonly kind: 'choice'; readonly question: QuestionId; readonly values: readonly string[]; readonly at: number }
  | { readonly kind: 'skip'; readonly question: QuestionId; readonly at: number };

/** A conversation kept in the visitor's browser. */
export interface Conversation {
  readonly id: string;
  readonly title: string;
  readonly updated: number;
  readonly turns: readonly Turn[];
}

/** Where conversations are kept: the browser's storage, or a stand-in in tests. */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}
