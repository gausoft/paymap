import type { Failure, FailureKind } from './watch-types';

/** Below this many characters a page is taken as rendered by script, not readable. */
export const MIN_READABLE_CHARS = 200;

/** Readable text beyond this is not a pricing page; it is refused before any pattern runs on it. */
export const MAX_READABLE_CHARS = 400_000;

/** A challenge page is short. Longer pages are real content that may merely load a challenge script. */
const MAX_CHALLENGE_CHARS = 1_500;

const CHALLENGE_MARKERS: RegExp[] = [
  /<title>\s*(?:just a moment|attention required|checking your browser|verifying you are human|security check|access denied)/i,
  /id=["']challenge-(?:form|running|error-text|stage)["']/i,
  /cf-browser-verification|cf_chl_opt|captcha-delivery|_Incapsula_Resource|px-captcha/i,
  /enable javascript and cookies to continue|pardon our interruption/i,
];

/** Builds a failure result. */
export function fail(kind: FailureKind, reason: string): Failure {
  return { ok: false, kind, reason };
}

/** What an unsuccessful HTTP status means for the watch. */
export function failureForStatus(status: number): Failure {
  if (status === 403 || status === 429) return fail('blocked', `HTTP ${status}`);
  if (status === 404 || status === 410) return fail('gone', `HTTP ${status}`);

  return fail('error', `HTTP ${status}`);
}

/** A bot-protection layer says so in a header, whatever the status. */
export function isChallengeHeader(headers: Headers): boolean {
  return headers.get('cf-mitigated')?.toLowerCase() === 'challenge';
}

/** A challenge page served with status 200: short, with a known marker in its markup. */
export function isChallengeBody(html: string, text: string): boolean {
  if (text.length > MAX_CHALLENGE_CHARS) return false;

  return CHALLENGE_MARKERS.some((marker) => marker.test(html));
}
