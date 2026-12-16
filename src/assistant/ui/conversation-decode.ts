import { QUESTION_IDS, type QuestionId } from '../types';
import type { Conversation, Turn } from './history-types';
import { decodeModelReading } from './model-reading';

/**
 * Conversations as stored. An entry an earlier version of the page wrote in another shape is left
 * out: it belongs to the visitor's browser, not to our data, and cannot be repaired.
 */
export function decodeConversations(raw: unknown): Conversation[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((entry: unknown) => {
    if (!isRecord(entry)) return [];

    const { id, title, updated, turns } = entry;

    if (typeof id !== 'string' || typeof title !== 'string' || typeof updated !== 'number' || !Array.isArray(turns) || turns.length === 0) return [];

    const decoded = turns.map(decodeTurn);

    return decoded.every((turn): turn is Turn => turn !== null) ? [{ id, title, updated, turns: decoded }] : [];
  });
}

function decodeTurn(raw: unknown): Turn | null {
  if (!isRecord(raw) || typeof raw['at'] !== 'number') return null;

  const at = raw['at'];
  const question = raw['question'];

  if (raw['kind'] === 'message' && typeof raw['text'] === 'string') {
    const model = decodeModelReading(raw['model']);

    return { kind: 'message', text: raw['text'], at, ...(model === null ? {} : { model }) };
  }
  if (!isQuestion(question)) return null;
  if (raw['kind'] === 'skip') return { kind: 'skip', question, at };
  if (raw['kind'] === 'choice' && isStrings(raw['values'])) return { kind: 'choice', question, values: raw['values'], at };

  return null;
}

function isQuestion(value: unknown): value is QuestionId {
  return QUESTION_IDS.some((id) => id === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStrings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
