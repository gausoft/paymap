import { z } from 'zod';

import { VERIFY_URL } from './constants';
import type { ChallengeCheck } from './types';

const answer = z.object({ success: z.boolean(), hostname: z.string().optional() });

/** Whether the challenge was solved by a person, on our own pages. An unreachable checker is a no. */
export async function isHuman({ secret, host, token, address }: ChallengeCheck): Promise<boolean> {
  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret, response: token, remoteip: address }),
      signal: AbortSignal.timeout(8000),
    });
    const { success, hostname } = answer.parse(await response.json());

    return success && hostname === host;
  } catch {
    return false;
  }
}
