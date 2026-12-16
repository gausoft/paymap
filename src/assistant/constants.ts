/** Address of the service that reads a message with a model. */
export const ASSISTANT_URL = '/api/assistant';

/** A shorter message is asked about only when nothing in it was recognised. */
export const MODEL_MIN_WORDS = 3;

/** Longest message sent to the model, in characters. */
export const MODEL_MAX_TEXT = 400;

export const MODEL_PATIENCE_MS = 12_000;

/** Longest wait for the person check before offering to try again. */
export const GATE_PATIENCE_MS = 120_000;

/** After this wait, the gate also offers to go on without the check. */
export const GATE_SLOW_MS = 10_000;

/** Where the session of this tab is kept, and how long: a little less than the service accepts it. */
export const SESSION_STORE_KEY = 'paymap.assistant.session';

export const SESSION_KEPT_MS = 110 * 60_000;

/** In this browser, shows the assistant while it is closed to the public. */
export const PREVIEW_KEY = 'paymap.assistant.preview';

/** `?assistant=on` opens the preview in this browser, `?assistant=off` closes it. */
export const PREVIEW_PARAMETER = 'assistant';
