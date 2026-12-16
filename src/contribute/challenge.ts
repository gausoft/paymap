import { loadTurnstile } from './load-turnstile';
import type { ChallengeOptions, Turnstile } from './turnstile-types';

/** How long sending waits for the check to finish, in milliseconds. A visitor may have a box to tick. */
const PATIENCE = 30_000;

/** Checks that the visitor is a person. Invisible most of the time, and loaded on the last step only. */
export class Challenge {
  private turnstile: Turnstile | null = null;

  private widget: string | null = null;

  private token: string | null = null;

  private opening: Promise<void> | null = null;

  private waiting: ((token: string | null) => void) | null = null;

  constructor(
    private readonly holder: HTMLElement,
    private readonly siteKey: string,
    private readonly language: string,
    private readonly options: ChallengeOptions = {},
  ) {}

  /** Loads the check once. After a failure, the next call tries again. */
  open(): void {
    if (this.siteKey === '') return;

    this.opening ??= this.load().catch(() => {
      this.opening = null;
      this.settle(null);
    });
  }

  /** The proof to send, or `null` when there is none. */
  async proof(): Promise<string | null> {
    if (this.token !== null || this.siteKey === '') return this.token;

    return new Promise((resolve) => {
      const timer = setTimeout(() => this.settle(null), this.options.patience ?? PATIENCE);
      this.waiting = (token) => {
        clearTimeout(timer);
        this.waiting = null;
        resolve(token);
      };
      this.open();
    });
  }

  /** A proof is good for one send. A box the visitor has not ticked yet is left alone. */
  renew(): void {
    if (this.token === null || this.widget === null) return;

    this.token = null;
    this.turnstile?.reset(this.widget);
  }

  /** Errors and expiries are retried by the check itself, which then gives a new proof. */
  private async load(): Promise<void> {
    this.turnstile = await loadTurnstile();

    this.widget ??= this.turnstile.render(this.holder, {
      sitekey: this.siteKey,
      language: this.language,
      theme: 'light',
      size: 'flexible',
      appearance: this.options.appearance ?? 'interaction-only',
      'response-field': false,
      'refresh-expired': 'auto',
      callback: (token) => this.settle(token),
      'before-interactive-callback': () => this.holder.classList.add('shown'),
      'error-callback': () => this.forget(),
      'expired-callback': () => this.forget(),
    });
  }

  private forget(): void {
    this.token = null;
  }

  private settle(token: string | null): void {
    this.token = token;
    this.waiting?.(token);
  }
}
