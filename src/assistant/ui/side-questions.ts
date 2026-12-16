import type { ModelReading } from '../model-types';
import type { MessageReading } from '../read-types';
import type { Criteria } from '../types';
import { merged } from './chat-criteria';
import type { RenderContext } from './chat-types';
import { freeAnswer } from './free-answer';

/** A question left without its country. */
interface Waiting {
  readonly reading: ModelReading;
  readonly said: MessageReading;
}

/** Questions asked beside the search: they are answered and leave the conversation where it was. */
export class SideQuestions {
  private waiting: Waiting | null = null;

  constructor(private readonly context: RenderContext) {}

  /** The markup of the answer, or `null` when the message belongs to the search. */
  answer(said: MessageReading, model: ModelReading | null, criteria: Criteria): string | null {
    // A country alone answers the question that asked for it.
    const resumed = model === null && said.country !== null ? this.waiting : null;
    const reading = model ?? resumed?.reading;
    this.waiting = null;

    if (reading === undefined) return null;

    const asked = resumed === null ? said : merged(resumed.said, said);
    const free = freeAnswer(this.context, { reading, said: asked, known: merged(criteria, asked) });
    if (free === null) return null;

    this.waiting = free.awaitsCountry ? { reading, said: asked } : null;

    return free.html;
  }

  reset(): void {
    this.waiting = null;
  }
}
