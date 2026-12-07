import { createHash } from 'node:crypto';

import { extractText } from './watch-extract';
import { fail, failureForStatus, isChallengeBody, isChallengeHeader, MAX_READABLE_CHARS, MIN_READABLE_CHARS } from './watch-failure';
import { resolvesToPublicAddress } from './watch-dns';
import { isAllowedByRobots } from './watch-robots';
import { isPublicHttpsUrl } from './watch-url';
import type { Failure, PageReading, Validators } from './watch-types';

const USER_AGENT = 'PayMapSourceWatch/0.1 (read-only check of cited pages)';
const TIMEOUT_MS = 20_000;
const MAX_REDIRECTS = 5;
const MAX_BYTES = 5_000_000;
const MAX_VALIDATOR_CHARS = 200;
/**
 * One fixed preference on every run, so the same address is served the same way to GitHub and to a maintainer.
 * The cited address usually pins the language anyway (`/fr/`, `?lang=en`); this only settles the rest.
 */
const ACCEPT_LANGUAGE = 'en;q=0.9, fr;q=0.8';

/** Robots.txt verdicts per origin, so a site is asked once per run. `undefined` means "everything is off limits". */
const robotsCache = new Map<string, string | undefined>();

/**
 * Reads a cited page: robots.txt, then the page, then its readable text. Never throws.
 * With validators from an earlier reading the request is conditional, and a 304 means "not modified".
 */
export async function readPage(url: string, validators: Validators = {}): Promise<PageReading> {
  try {
    const start = new URL(url);

    if (!isPublicHttpsUrl(start)) return fail('error', 'not a public https address');

    const followed = await followRedirects(start, validators);

    if (!('response' in followed)) return followed;

    const { response } = followed;

    if (isChallengeHeader(response.headers)) return fail('blocked', 'bot-protection challenge (header)');
    if (response.status === 304) return { ok: true, notModified: true };
    if (!response.ok) return failureForStatus(response.status);

    const body = await readCapped(response);

    if (body === undefined) return fail('error', 'page larger than the size limit');

    return withValidators(toReading(body, response.headers.get('content-type') ?? ''), response.headers);
  } catch (error) {
    return fail('error', describeError(error));
  }
}

/** Asks the server to answer 304 when the page is the one recorded. */
function conditionalHeaders(validators: Validators): Record<string, string> {
  return {
    ...(validators.etag === undefined ? {} : { 'if-none-match': validators.etag }),
    ...(validators.last_modified === undefined ? {} : { 'if-modified-since': validators.last_modified }),
  };
}

/** Remembers what the server said about this version, for the next conditional request. */
function withValidators(reading: PageReading, headers: Headers): PageReading {
  if (!reading.ok || !('text' in reading)) return reading;

  const etag = headers.get('etag')?.slice(0, MAX_VALIDATOR_CHARS);
  const lastModified = headers.get('last-modified')?.slice(0, MAX_VALIDATOR_CHARS);
  const validators: Validators = { ...(etag ? { etag } : {}), ...(lastModified ? { last_modified: lastModified } : {}) };

  return Object.keys(validators).length === 0 ? reading : { ...reading, validators };
}

/** HTML becomes readable text; any other document is tracked by the fingerprint of its bytes. */
function toReading(body: Uint8Array, contentType: string): PageReading {
  const type = contentType.split(';')[0]?.trim().toLowerCase() ?? '';

  if (type !== '' && type !== 'text/html' && type !== 'application/xhtml+xml') {
    const fingerprint = createHash('sha256').update(body).digest('hex');

    return { ok: true, text: `binary document (${type}), ${body.length} bytes`, document: fingerprint };
  }

  const html = new TextDecoder(charsetOf(contentType)).decode(body);
  const text = extractText(html);

  if (isChallengeBody(html, text)) return fail('blocked', 'bot-protection challenge page');

  if (text.length > MAX_READABLE_CHARS) return fail('error', 'readable text larger than the limit');

  if (text.length < MIN_READABLE_CHARS) {
    return fail('needs-script', 'almost no readable text: the page is probably rendered by script');
  }

  return { ok: true, text };
}

function charsetOf(contentType: string): string {
  const charset = /charset=([\w-]+)/i.exec(contentType)?.[1] ?? 'utf-8';

  try {
    new TextDecoder(charset);

    return charset;
  } catch {
    return 'utf-8';
  }
}

/** Follows redirects by hand: every hop is public https and allowed by that site's robots.txt. */
async function followRedirects(start: URL, validators: Validators): Promise<{ response: Response } | Failure> {
  let current = start;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (!(await resolvesToPublicAddress(current.hostname))) return fail('error', 'host resolves to a non-public address');
    if (!(await robotsAllows(current))) return fail('robots', `disallowed by robots.txt (${current.host})`);

    const response = await fetch(current, {
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml,application/pdf', 'accept-language': ACCEPT_LANGUAGE, ...(current.origin === start.origin ? conditionalHeaders(validators) : {}) },
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const location = response.headers.get('location');

    if (response.status < 300 || response.status >= 400 || location === null) return { response };

    current = new URL(location, current);

    if (!isPublicHttpsUrl(current)) return fail('error', 'redirected to a non-public address');
  }

  return fail('error', 'too many redirects');
}

/** Body bytes, or undefined when larger than the limit. */
async function readCapped(response: Response): Promise<Uint8Array | undefined> {
  const reader = response.body?.getReader();

  if (reader === undefined) return new Uint8Array();

  const chunks: Uint8Array[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;

    size += value.length;

    if (size > MAX_BYTES) {
      await reader.cancel();

      return undefined;
    }

    chunks.push(value);
  }

  return Buffer.concat(chunks);
}

/** No robots.txt (404) allows everything; a server error means we stay away. */
async function robotsAllows(target: URL): Promise<boolean> {
  if (!robotsCache.has(target.origin)) robotsCache.set(target.origin, await fetchRobots(target));

  const robots = robotsCache.get(target.origin);

  return robots === undefined ? false : isAllowedByRobots(robots, target.pathname + target.search);
}

async function fetchRobots(target: URL): Promise<string | undefined> {
  try {
    const response = await fetch(new URL('/robots.txt', target), {
      headers: { 'user-agent': USER_AGENT },
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (response.status >= 500) return undefined;

    return response.ok ? await response.text() : '';
  } catch {
    return '';
  }
}

/** `fetch failed` alone says nothing: add the underlying cause. */
function describeError(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown network error';

  const cause = error.cause instanceof Error ? `: ${error.cause.message}` : '';

  return `${error.message}${cause}`;
}
