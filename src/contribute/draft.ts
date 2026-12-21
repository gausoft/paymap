import type { Answers } from './types';

/** Who the visitor is and what they agreed to never stay on the device. */
const NEVER_KEPT: readonly string[] = ['email', 'credit', 'credit_name', 'licence', 'proof', 'linked'];

/** An unfinished form, kept in this browser only. A browser that refuses storage simply keeps nothing. */
export class Draft {
  constructor(private readonly key: string) {}

  read(): Answers {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(this.key) ?? '{}');

      return isAnswers(saved) ? saved : {};
    } catch {
      return {};
    }
  }

  /** Whether the answers were really kept. */
  write(answers: Answers): boolean {
    try {
      localStorage.setItem(this.key, JSON.stringify(Object.fromEntries(Object.entries(answers).filter(([field]) => !NEVER_KEPT.includes(field)))));

      return true;
    } catch {
      return false;
    }
  }

  clear(): void {
    try {
      localStorage.removeItem(this.key);
    } catch {
      // Nothing was kept.
    }
  }
}

const isAnswers = (value: unknown): value is Answers =>
  typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((entry) => Array.isArray(entry) && entry.every((item) => typeof item === 'string'));
