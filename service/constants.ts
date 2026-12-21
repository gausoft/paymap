/** Largest request accepted, in bytes. The longest honest form is far below. */
export const MAX_BODY = 32_768;

/** Sends accepted from one address per hour. Mobile networks share an address between many people. */
export const MAX_ATTEMPTS = 20;

export const ATTEMPT_WINDOW_MS = 3_600_000;

/** How long a sender digest is kept. */
export const ATTEMPT_LIFE_MS = 86_400_000;

/** How long an e-mail and a proof of use are kept once a maintainer has decided. */
export const EMAIL_LIFE_MS = 30 * 86_400_000;

/** How long an e-mail and a proof of use are kept when nobody has decided. */
export const UNDECIDED_EMAIL_LIFE_MS = 180 * 86_400_000;

export const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Longest challenge token, as its provider documents it. */
export const MAX_TOKEN = 2048;
