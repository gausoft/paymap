import type { ModelReading } from '../model-types';
import { readMessage } from '../read-message';
import type { MessageReading } from '../read-types';
import { smallTalk } from '../small-talk';
import { bareAmount, completed, needsModel } from '../understood';
import type { RenderContext } from './chat-types';
import { HumanGate } from './human-gate';
import { ModelClient } from './model-client';
import type { Reveal } from './reveal';

export interface Understood {
  readonly reading: MessageReading;
  readonly model: ModelReading | null;
}

/** Reads a message: its words, and the model when one is set up and the words are not enough. */
export class Understanding {
  /** Absent while no model is set up: the words are then read alone. */
  private readonly client: ModelClient | null;

  constructor(
    root: HTMLElement,
    private readonly context: RenderContext,
    private readonly reveal: Reveal,
  ) {
    const holder = root.querySelector<HTMLElement>('[data-gate]');
    const gate = holder === null ? null : new HumanGate(holder, context.locale);

    this.client = gate === null ? null : new ModelClient(gate);
    // The visitor is checked on arrival, before they write anything.
    void gate?.session();
  }

  /** `kept` is what the model read the first time; `undefined` lets it be asked. */
  async of(message: string, known: string | null, kept: ModelReading | null | undefined, waiting: boolean): Promise<Understood> {
    const { reference } = this.context.payload;
    const words = readMessage(message, reference, known);
    const polite = kept === undefined ? smallTalk(message, waiting) : null;
    const ask = kept === undefined && polite === null && needsModel(message, words, waiting);
    const model = polite ?? (ask ? await this.ask(message) : (kept ?? null));

    if (model === null) return { reading: words, model };

    // Read again with the country found, so that an amount gets its currency.
    const reading = completed(readMessage(message, reference, model.country ?? known), model, reference, message);
    const amount = reading.amount ?? (model.intent === 'price' ? bareAmount(message, reading.country ?? known, reference) : null);

    return { reading: { ...reading, amount }, model };
  }

  /** Shows the assistant at work while the model reads. */
  private async ask(message: string): Promise<ModelReading | null> {
    if (this.client === null) return null;

    const [model] = await Promise.all([this.client.read(message), this.reveal.think([this.context.t.thinking.read])]);

    return model;
  }
}
