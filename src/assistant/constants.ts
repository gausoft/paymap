/** Address of the service that reads a message with a model. */
export const ASSISTANT_URL = '/api/assistant';

/** A shorter message is an answer or a name: the model is not asked about it. */
export const MODEL_MIN_WORDS = 3;

/** Longest message sent to the model, in characters. */
export const MODEL_MAX_TEXT = 400;

export const MODEL_PATIENCE_MS = 12_000;

/** Longest wait for the person check before going on without the model. */
export const PROOF_PATIENCE_MS = 6000;

/** In this browser, shows the assistant while it is closed to the public. */
export const PREVIEW_KEY = 'paymap.assistant.preview';

/** `?assistant=on` opens the preview in this browser, `?assistant=off` closes it. */
export const PREVIEW_PARAMETER = 'assistant';
