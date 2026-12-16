import { Challenge } from '../../contribute/challenge';
import { need } from '../../contribute/dom';
import { ASSISTANT_URL, GATE_PATIENCE_MS, GATE_SLOW_MS, MODEL_PATIENCE_MS } from '../constants';
import { recallSession, keepSession, dropSession, recallSkip, keepSkip } from './session-memory';

/**
 * The step before the chat: the visitor is checked once and gets an anonymous session for this
 * tab. Who cannot pass may go on without the model, the questions with choices still work.
 */
export class HumanGate {
  private readonly challenge: Challenge;
  private passing: Promise<string> | null = null;
  private skipped = recallSkip();
  private leave: (() => void) | null = null;
  private retry: (() => void) | null = null;

  constructor(private readonly gate: HTMLElement, language: string) {
    this.challenge = new Challenge(need(gate, '[data-gate-check]'), gate.dataset['gate'] ?? '', language, { appearance: 'always', patience: GATE_PATIENCE_MS });
    gate.addEventListener('click', (event) => this.onClick(event));
  }

  /** The session of this visitor, asked for when there is none, or `''` when they go on without. */
  session(): Promise<string> {
    const kept = this.skipped ? '' : recallSession();
    if (this.skipped || kept !== '') return Promise.resolve(kept);

    this.passing ??= this.hold().finally(() => (this.passing = null));

    return this.passing;
  }

  /** The service no longer takes this session: the next call checks again. */
  forget(): void {
    dropSession();
  }

  private async hold(): Promise<string> {
    this.challenge.renew();
    this.offer('wait', false);
    this.show(true);
    const slow = setTimeout(() => this.offer('skip', true), GATE_SLOW_MS);
    const left = new Promise<string>((resolve) => (this.leave = () => resolve('')));
    const session = await Promise.race([this.check(), left]);

    clearTimeout(slow);
    this.show(false);

    return session;
  }

  private async check(): Promise<string> {
    for (;;) {
      const token = await this.challenge.proof();
      const session = token === null ? '' : await open(token);

      if (session !== '') {
        keepSession(session);

        return session;
      }

      await this.failed();
    }
  }

  /** Says the check did not go through, and waits for another try. */
  private failed(): Promise<void> {
    this.challenge.renew();
    this.offer('failed', true);
    this.offer('retry', true);
    this.offer('skip', true);

    return new Promise((resolve) => {
      this.retry = () => {
        this.offer('wait', false);
        resolve();
      };
    });
  }

  private onClick(event: Event): void {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest('[data-gate-retry]')) this.retry?.();

    if (target?.closest('[data-gate-skip]')) {
      this.skipped = true;
      keepSkip();
      this.leave?.();
    }
  }

  /** `wait` hides what a failure or a long wait brought up. */
  private offer(part: 'wait' | 'failed' | 'retry' | 'skip', on: boolean): void {
    const parts = part === 'wait' ? ['failed', 'retry'] : [part];

    for (const name of parts) need(this.gate, `[data-gate-${name}]`).hidden = !on;
  }

  /** While it shows, nothing behind it can be reached. */
  private show(on: boolean): void {
    const held = this.gate.parentElement?.contains(document.activeElement) === true;
    this.gate.hidden = !on;

    for (const element of this.gate.parentElement?.children ?? []) {
      if (element !== this.gate && element instanceof HTMLElement) element.inert = on;
    }

    if (on && held) this.gate.focus({ preventScroll: true });
    if (!on) [...(this.gate.parentElement?.querySelectorAll('textarea') ?? [])].find((field) => field.offsetParent !== null)?.focus({ preventScroll: true });
  }
}

/** Trades a proof for a session, or `''` when the service refuses or does not answer. */
async function open(challenge: string): Promise<string> {
  try {
    const response = await fetch(ASSISTANT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ challenge }), signal: AbortSignal.timeout(MODEL_PATIENCE_MS) });
    if (!response.ok) return '';

    const reply: unknown = await response.json();

    return typeof reply === 'object' && reply !== null && 'session' in reply && typeof reply.session === 'string' ? reply.session : '';
  } catch {
    return '';
  }
}
