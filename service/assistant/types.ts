import type { ChallengeCheck, Database } from '../types';
import type { ModelInput, ModelReading } from '../../src/assistant/model-types';

/** The part of a Workers AI binding the service uses. Its answer is checked before use. */
export interface Model {
  run(model: string, input: ModelInput): Promise<unknown>;
}

export interface AssistantEnvironment {
  readonly AI: Model;
  readonly DB: Database;
  readonly TURNSTILE_SECRET: string;
  /** Key of the sessions and of the address digests. */
  readonly SESSION_KEY: string;
  /** Host a solved challenge must come from, and the only one allowed to call. */
  readonly CHALLENGE_HOST: string;
}

/** What a request needs from outside, replaced in tests. */
export interface AssistantTools {
  readonly now: () => Date;
  readonly isHuman: (check: ChallengeCheck) => Promise<boolean>;
  readonly read: (text: string) => Promise<ModelReading | null>;
}

export interface Caller {
  readonly session: string;
  readonly address: string;
}
