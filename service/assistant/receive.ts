import { z } from 'zod';

import { ASSISTANT_URL } from '../../src/assistant/constants';
import { network } from '../network';
import { readBody } from '../read-body';
import { senderDigest } from '../sender';
import { MAX_BODY, MAX_TEXT } from './constants';
import { openSession, sessionId } from './session';
import { Store } from './store';
import type { AssistantEnvironment, AssistantTools } from './types';

const question = z.object({ text: z.string().trim().min(1).max(MAX_TEXT).optional(), session: z.string().max(200).optional(), challenge: z.string().max(2048).optional() });

/**
 * Reads one message with the model: from our own pages, by someone proven to be a person, within
 * the limits. The message is passed to the model and kept nowhere. Without a message, it only
 * opens the session.
 */
export async function receive(request: Request, env: AssistantEnvironment, tools: AssistantTools): Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname !== ASSISTANT_URL) return reply(404);
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('Origin') !== url.origin) return reply(403);
  if (request.headers.get('Content-Type')?.split(';')[0]?.trim() !== 'application/json') return reply(415);

  const body = question.safeParse(await readBody(request, MAX_BODY));
  if (!body.success) return reply(400);

  const now = tools.now();
  const address = request.headers.get('CF-Connecting-IP') ?? '';
  const { text, challenge } = body.data;
  let token = body.data.session ?? '';
  let id = await sessionId(token, env.SESSION_KEY, now);

  if (id === null) {
    const proven = challenge !== undefined && (await tools.isHuman({ secret: env.TURNSTILE_SECRET, host: env.CHALLENGE_HOST, token: challenge, address }));
    if (!proven) return reply(401);

    token = await openSession(env.SESSION_KEY, now);
    id = (await sessionId(token, env.SESSION_KEY, now)) ?? '';
  }

  if (text === undefined) return Response.json({ session: token }, { headers: { 'Cache-Control': 'no-store' } });

  const caller = { session: id, address: await senderDigest(network(address), env.SESSION_KEY) };
  if (!(await new Store(env.DB).allow(caller, now))) return reply(429);

  const reading = await tools.read(text);

  return reading === null ? reply(503) : Response.json({ reading, session: token }, { headers: { 'Cache-Control': 'no-store' } });
}

function reply(status: number): Response {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
}
