/** The part of the Turnstile script the forms use. */
export interface Turnstile {
  render(container: HTMLElement, options: TurnstileOptions): string;
  reset(widget: string): void;
}

export interface TurnstileOptions {
  readonly sitekey: string;
  readonly language: string;
  readonly theme: 'light';
  readonly size: 'flexible';
  readonly appearance: 'always' | 'interaction-only';
  readonly 'response-field': boolean;
  readonly 'refresh-expired': 'auto';
  readonly callback: (token: string) => void;
  readonly 'before-interactive-callback': () => void;
  readonly 'error-callback': () => void;
  readonly 'expired-callback': () => void;
}

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

/** What a caller may change in the check. */
export interface ChallengeOptions {
  /** `always` keeps the widget on screen, for a step made for it. */
  readonly appearance?: 'always' | 'interaction-only';
  readonly patience?: number;
}
