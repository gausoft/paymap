import { ASSISTANT_URL, MODEL_PATIENCE_MS } from '../constants';
import type { ModelReading } from '../model-types';
import type { HumanGate } from './human-gate';
import { decodeReply } from './model-reply';

/**
 * Asks the service to read a message, under the anonymous session the gate obtained. Every
 * failure is `null`: the assistant then goes on without the model.
 */
export class ModelClient {
  constructor(private readonly gate: HumanGate) {}

  async read(text: string): Promise<ModelReading | null> {
    try {
      let response = await this.post(text);

      // The session ended: check again, once.
      if (response?.status === 401) {
        this.gate.forget();
        response = await this.post(text);
      }

      if (response === null || !response.ok) return null;

      return decodeReply(await response.json())?.reading ?? null;
    } catch {
      return null;
    }
  }

  private async post(text: string): Promise<Response | null> {
    const session = await this.gate.session();
    if (session === '') return null;

    return fetch(ASSISTANT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, session }),
      signal: AbortSignal.timeout(MODEL_PATIENCE_MS),
    });
  }
}
