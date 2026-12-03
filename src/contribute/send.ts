import { CONTRIBUTIONS_URL } from './constants';
import type { Submission } from './types';

/** A stalled connection counts as a failure after this many milliseconds. */
const PATIENCE = 20_000;

/** Sends a finished form. Only a clear yes from the service counts as sent. */
export async function send(submission: Submission): Promise<boolean> {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(submission), signal: AbortSignal.timeout(PATIENCE) });

    return response.status === 201;
  } catch {
    return false;
  }
}
