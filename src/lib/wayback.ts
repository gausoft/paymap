import { acceptCopyUrl, closestCopy } from './wayback-url';

const USER_AGENT = 'PayMapSourceWatch/0.1 (read-only check of cited pages)';
const FIND_TIMEOUT_MS = 20_000;
const SAVE_TIMEOUT_MS = 150_000;

export type SaveResult = { ok: true; copy: string } | { ok: false; reason: string; rateLimited: boolean };

/** Copy closest to a day (`YYYY-MM-DD`), taken from what archive.org already holds. No side effect. */
export async function findCopyNear(url: string, day: string): Promise<string | undefined> {
  const stamp = day.replaceAll('-', '');
  const query = new URLSearchParams({ url, timestamp: stamp });

  try {
    const response = await fetch(`https://archive.org/wayback/available?${query}`, {
      headers: { 'user-agent': USER_AGENT },
      signal: AbortSignal.timeout(FIND_TIMEOUT_MS),
    });

    return response.ok ? closestCopy(await response.json()) : undefined;
  } catch {
    return undefined;
  }
}

/** Asks archive.org to take a fresh copy now. The answer is a redirect to the new copy, after about 30 s. */
export async function saveCopy(url: string): Promise<SaveResult> {
  try {
    const response = await fetch(`https://web.archive.org/save/${url}`, {
      headers: { 'user-agent': USER_AGENT },
      redirect: 'manual',
      signal: AbortSignal.timeout(SAVE_TIMEOUT_MS),
    });

    if (response.status === 429) return { ok: false, reason: 'rate limited by archive.org', rateLimited: true };

    const copy = acceptCopyUrl(response.headers.get('location') ?? '');

    if (response.status >= 300 && response.status < 400 && copy !== undefined) return { ok: true, copy };

    return { ok: false, reason: `unexpected answer (HTTP ${response.status})`, rateLimited: false };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.message : 'network error', rateLimited: false };
  }
}
