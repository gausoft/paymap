import { Challenge } from '../../contribute/challenge';
import { ASSISTANT_URL, MODEL_PATIENCE_MS, PROOF_PATIENCE_MS } from '../constants';
import type { ModelReading } from '../model-types';
import { decodeReply } from './model-reply';

/**
 * Asks the service to read a message. The visitor is checked once, then carries an anonymous
 * session held in memory. Every failure is `null`: the assistant then goes on without the model.
 */
export class ModelClient {
  private session = '';
  private readonly challenge: Challenge;

  constructor(holder: HTMLElement, language: string) {
    this.challenge = new Challenge(holder, holder.dataset['challenge'] ?? '', language);
  }

  async read(text: string): Promise<ModelReading | null> {
    try {
      let response = this.session === '' ? await this.prove(text) : await this.post(text, { session: this.session });

      // The session ended: prove again, once.
      if (response?.status === 401 && this.session !== '') {
        this.session = '';
        response = await this.prove(text);
      }

      if (response === null || !response.ok) return null;

      const reply = decodeReply(await response.json());
      if (reply === null) return null;

      this.session = reply.session;

      return reply.reading;
    } catch {
      return null;
    }
  }

  /** Nothing is sent without a proof: the check may be blocked or slow to answer. */
  private async prove(text: string): Promise<Response | null> {
    const late = new Promise<null>((resolve) => setTimeout(() => resolve(null), PROOF_PATIENCE_MS));
    const challenge = await Promise.race([this.challenge.proof(), late]);
    if (challenge === null) return null;

    this.challenge.renew();

    return this.post(text, { challenge });
  }

  private post(text: string, identity: Readonly<Record<string, string>>): Promise<Response> {
    return fetch(ASSISTANT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, ...identity }),
      signal: AbortSignal.timeout(MODEL_PATIENCE_MS),
    });
  }
}
