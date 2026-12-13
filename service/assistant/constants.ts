/** Workers AI model that reads a message. */
export const MODEL = '@cf/google/gemma-4-26b-a4b-it';

/** Longest message read, in characters. A visitor describes a case in a sentence or two. */
export const MAX_TEXT = 400;

/** Largest request accepted, in bytes: the message, a session and a challenge token. */
export const MAX_BODY = 8192;

/** Longest answer asked from the model, in tokens. */
export const MAX_ANSWER_TOKENS = 200;

export const MODEL_TIMEOUT_MS = 7000;

export const SESSION_LIFE_MS = 2 * 3_600_000;

export const HOUR_MS = 3_600_000;

export const DAY_MS = 86_400_000;

/** Readings accepted from one anonymous session per hour. */
export const MAX_PER_SESSION = 30;

/** Readings accepted from one address per hour. Mobile networks share an address between many people. */
export const MAX_PER_ADDRESS = 60;

/** Readings accepted from one address per day, so that one address cannot use up the day. */
export const MAX_PER_ADDRESS_DAY = 100;

/** Readings accepted per day for everybody, kept under the free daily quota of the model. */
export const MAX_PER_DAY = 600;
