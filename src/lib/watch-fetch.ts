import { extractText, MIN_READABLE_CHARS } from './watch-extract';
import { isAllowedByRobots } from './watch-robots';
import type { PageReading } from './watch-types';

const USER_AGENT = 'PayMapSourceWatch/0.1 (read-only check of cited pages)';
const TIMEOUT_MS = 20_000;

/** Reads a cited page: robots.txt first, then the page, then its readable text. Never throws. */
export async function readPage(url: string): Promise<PageReading> {
  try {
    const target = new URL(url);

    if (!(await robotsAllows(target))) return { ok: false, reason: 'blocked by robots.txt' };

    const response = await fetch(target, {
      headers: { 'user-agent': USER_AGENT, accept: 'text/html,application/xhtml+xml' },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) return { ok: false, reason: `HTTP ${response.status}` };

    const text = extractText(await response.text());

    if (text.length < MIN_READABLE_CHARS) {
      return { ok: false, reason: 'almost no readable text: the page is probably rendered by script' };
    }

    return { ok: true, text };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'unknown network error' };
  }
}

/** A missing or unreadable robots.txt allows everything, as the standard says. */
async function robotsAllows(target: URL): Promise<boolean> {
  try {
    const response = await fetch(new URL('/robots.txt', target), {
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) return true;

    return isAllowedByRobots(await response.text(), target.pathname + target.search);
  } catch {
    return true;
  }
}
