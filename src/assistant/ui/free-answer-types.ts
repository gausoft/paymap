import type { FreeAnswerStrings } from '../../i18n/free-answer-types';
import type { ModelReading } from '../model-types';
import type { MessageReading } from '../read-types';
import type { Criteria } from '../types';
import type { RenderContext } from './chat-types';

/** A question to answer from the sheets. */
export interface FreeQuestion {
  readonly reading: ModelReading;
  /** What the message itself names. */
  readonly said: MessageReading;
  /** The same, on top of what the conversation already knows. */
  readonly known: Criteria;
}

export interface FreeContext extends RenderContext {
  readonly strings: FreeAnswerStrings;
}

export interface FreeAnswer {
  readonly html: string;
  /** The answer asked for the country: the next message may give it. */
  readonly awaitsCountry: boolean;
}
