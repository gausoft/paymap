import type { HeroData } from '../lib/hero-types';
import type { ReadingReference } from './read-types';
import type { AssistantService } from './types';

/** Everything the assistant needs in the browser, built with the site: no server is asked. */
export interface AssistantPayload {
  readonly services: readonly AssistantService[];
  readonly reference: ReadingReference;
  /** Names, logos and addresses in the page language, shared with the home picker. */
  readonly display: Omit<HeroData, 'initial'>;
  /** Number format of the page language: `fr-FR`. */
  readonly numbers: string;
  /** Latest day a sheet was verified, `2026-12-05`. */
  readonly verified: string;
}
