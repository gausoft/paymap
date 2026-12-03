import { CONTRIBUTIONS_URL } from '../src/contribute/constants';
import { MAX_BODY } from './constants';
import { network } from './network';
import { readSubmission, toContribution } from './read-submission';
import { senderDigest } from './sender';
import { Store } from './store';
import type { Environment, Tools } from './types';

/** Receives one contribution: checked, proven human, then kept for a maintainer. Nothing is published here. */
export async function receive(request: Request, env: Environment, tools: Tools): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== CONTRIBUTIONS_URL) return reply(404);
  if (request.method !== 'POST') return reply(405, { Allow: 'POST' });
  if (request.headers.get('Origin') !== url.origin) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0]?.trim() !== 'application/json') return reply(415);

  const now = tools.now();
  const submission = readSubmission(await readBody(request), now);
  if (submission === null) return reply(400);

  const store = new Store(env.DB);
  const address = request.headers.get('CF-Connecting-IP') ?? '';
  if (!(await store.allowAttempt(await senderDigest(network(address), env.SENDER_KEY), now))) return reply(429, { 'Retry-After': '3600' });

  // The visitor tries again after a lost answer: the challenge is spent, the contribution is already here.
  if (await store.has(submission.id)) return reply(201);

  if (!(await tools.isHuman({ secret: env.TURNSTILE_SECRET, host: env.CHALLENGE_HOST, token: submission.challenge, address }))) return reply(403);

  await store.add(toContribution(submission), now);

  return reply(201);
}

/** The decoded body, or `null` when it is too large or is not JSON. */
async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (reader === undefined) return null;

  const chunks: Uint8Array[] = [];
  let size = 0;
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.byteLength;
    if (size > MAX_BODY) {
      await reader.cancel();

      return null;
    }
    chunks.push(part.value);
  }

  try {
    return JSON.parse(await new Blob(chunks as BlobPart[]).text());
  } catch {
    return null;
  }
}

function reply(status: number, headers: Readonly<Record<string, string>> = {}): Response {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}
