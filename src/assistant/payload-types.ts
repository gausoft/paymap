import type { HeroData } from '../lib/hero-types';
import type { ReadingReference } from './read-types';
import type { AssistantService } from './types';

export interface AssistantTerm {
  readonly id: string;
  readonly name: string;
  readonly definition: string;
  readonly example?: string | undefined;
}

/** One payout delay as a sheet words it, in the page language. */
export interface AssistantDelay {
  readonly country?: string | undefined;
  readonly text: string;
}

/** Everything the assistant needs in the browser, built with the site: no server is asked. */
export interface AssistantPayload {
  readonly services: readonly AssistantService[];
  readonly reference: ReadingReference;
  /** Names, logos and addresses in the page language, shared with the home picker. */
  readonly display: Omit<HeroData, 'initial'>;
  /** Number format of the page language: `fr-FR`. */
  readonly numbers: string;
  /** Glossary entries in the page language, for "what is" questions. */
  readonly terms: readonly AssistantTerm[];
  /** Payout delays by service slug. */
  readonly delays: Readonly<Record<string, readonly AssistantDelay[]>>;
  /** Latest day a sheet was verified, `2026-12-05`. */
  readonly verified: string;
}
