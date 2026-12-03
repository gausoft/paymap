import { z } from 'zod';

import type { Issue } from './types';

const API = 'https://api.github.com';

const INSIDERS: ReadonlySet<string> = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);

const created = z.object({ number: z.number().int() });

const listed = z.array(z.object({ number: z.number().int(), body: z.string().nullable(), author_association: z.string().optional(), pull_request: z.unknown().optional() }));

/**
 * Number of the issue that carries the marker, created when there is none. An issue whose answer was lost is
 * found again instead of being created twice. `null` when GitHub does not answer as expected.
 */
export async function openIssue(issue: Issue, marker: string, repo: string, token: string): Promise<number | null> {
  const call = (path: string, init: RequestInit = {}): Promise<Response> =>
    fetch(`${API}/repos/${repo}/issues${path}`, {
      ...init,
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'paymap-contributions', 'X-GitHub-Api-Version': '2022-11-28' },
      signal: AbortSignal.timeout(10_000),
    });

  try {
    const recent = await call('?state=all&sort=created&direction=desc&per_page=50');
    if (!recent.ok) return null;

    // Anyone can copy a marker into an issue of theirs: only the project's own count.
    const known = listed.parse(await recent.json()).find((found) => found.pull_request === undefined && INSIDERS.has(found.author_association ?? '') && found.body?.endsWith(marker) === true);
    if (known !== undefined) return known.number;

    const answer = await call('', { method: 'POST', body: JSON.stringify({ ...issue, body: `${issue.body}\n\n${marker}` }) });

    return answer.status === 201 ? created.parse(await answer.json()).number : null;
  } catch {
    return null;
  }
}
