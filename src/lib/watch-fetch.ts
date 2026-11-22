import { extractText, MIN_READABLE_CHARS } from './watch-extract';
import { isAllowedByRobots } from './watch-robots';
import { isPublicHttpsUrl } from './watch-url';
import type { PageReading } from './watch-types';

const USER_AGENT = 'PayMapSourceWatch/0.1 (read-only check of cited pages)';
const TIMEOUT_MS = 20_000;
const MAX_REDIRECTS = 5;
const MAX_BYTES = 5_000_000;

/** Reads a cited page: robots.txt first, then the page, then its readable text. Never throws. */
export async function readPage(url: string): Promise<PageReading> {
  try {
    const target = new URL(url);

    if (!isPublicHttpsUrl(target)) return { ok: false, reason: 'not a public https address' };
    if (!(await robotsAllows(target))) return { ok: false, reason: 'blocked by robots.txt' };

    const response = await followRedirects(target);

    if (response === undefined) return { ok: false, reason: 'redirected to a non-public address or too many redirects' };
    if (!response.ok) return { ok: false, reason: `HTTP ${response.status}` };

    const body = await readCapped(response);

    if (body === undefined) return { ok: false, reason: 'page larger than the size limit' };

    const text = extractText(body);

    if (text.length < MIN_READABLE_CHARS) {
      return { ok: false, reason: 'almost no readable text: the page is probably rendered by script' };
    }

    return { ok: true, text };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'unknown network error' };
  }
}

/** Follows redirects by hand so that every hop is checked like the first address. */
async function followRedirects(start: URL): Promise<Response | undefined> {
  let current = start;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const response = await fetch(current, {
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml' },
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const location = response.headers.get('location');

    if (response.status < 300 || response.status >= 400 || location === null) return response;

    current = new URL(location, current);

    if (!isPublicHttpsUrl(current)) return undefined;
  }

  return undefined;
}

/** Body as text, or undefined when it is larger than the limit. */
async function readCapped(response: Response): Promise<string | undefined> {
  const reader = response.body?.getReader();

  if (reader === undefined) return '';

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

  return Buffer.concat(chunks).toString('utf8');
}

/** A missing or unreadable robots.txt allows everything, as the standard says. */
async function robotsAllows(target: URL): Promise<boolean> {
  try {
    const response = await fetch(new URL('/robots.txt', target), {
      headers: { 'user-agent': USER_AGENT },
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) return true;

    return isAllowedByRobots(await response.text(), target.pathname + target.search);
  } catch {
    return true;
  }
}
