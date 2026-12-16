import type { ModelReading } from '../../src/assistant/model-types';
import { MODEL, MODEL_TIMEOUT_MS } from './constants';
import { decode } from './decode';
import { modelInput } from './prompt';
import type { Model } from './types';

/** Asks the model to read a message. A slow or failing model is `null`: the page does without. */
export async function read(model: Model, text: string): Promise<ModelReading | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), MODEL_TIMEOUT_MS);
  });

  try {
    return decode(await Promise.race([model.run(MODEL, modelInput(text)), late]));
  } catch (error) {
    // The name only: a message could quote what the visitor wrote.
    console.error('Model not answering', error instanceof Error ? error.name : 'unknown');

    return null;
  } finally {
    clearTimeout(timer);
  }
}
