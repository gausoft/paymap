import { decodeModelReading } from './model-reading';
import type { ModelReply } from './model-reply-types';

/** The answer of the service, or `null` when it is not shaped as one. */
export function decodeReply(raw: unknown): ModelReply | null {
  if (typeof raw !== 'object' || raw === null || !('session' in raw) || !('reading' in raw)) return null;

  const reading = decodeModelReading(raw.reading);

  return typeof raw.session === 'string' && reading !== null ? { session: raw.session, reading } : null;
}
