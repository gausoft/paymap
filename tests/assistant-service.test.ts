import { describe, expect, it } from 'vitest';

import { receive } from '../service/assistant/receive';
import type { AssistantEnvironment, AssistantTools } from '../service/assistant/types';
import type { Database, Statement } from '../service/types';

/** A database that counts every reading, or refuses them all once the limit is said to be reached. */
function database(admits: boolean): Database {
  const statement: Statement = { bind: () => statement, run: async () => undefined, first: async () => (admits ? { counted: 1 } : null), all: async () => ({ results: [] }) };

  return { prepare: () => statement };
}

const env = (admits = true): AssistantEnvironment => ({ AI: { run: async () => null }, DB: database(admits), TURNSTILE_SECRET: 's', SESSION_KEY: 'k', CHALLENGE_HOST: 'paymap.africa' });

const tools = (human = true): AssistantTools => ({
  now: () => new Date('2026-12-13T12:00:00Z'),
  isHuman: async () => human,
  read: async () => ({ intent: 'find', country: 'TG', methods: [], wanted: [], services: [], terms: [], aspect: null }),
});

function request(body: unknown, origin = 'https://paymap.africa'): Request {
  return new Request('https://paymap.africa/api/assistant', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
}

describe('the assistant service', () => {
  it('reads a message once the visitor is proven, then on the session alone', async () => {
    const first = await receive(request({ text: 'je vends au Togo', challenge: 't' }), env(), tools());
    const { session } = (await first.json()) as { session: string };
    const next = await receive(request({ text: 'je vends au Togo', session }), env(), tools(false));

    expect([first.status, next.status]).toEqual([200, 200]);
  });

  it('refuses a stranger, another site, a long message and a large request', async () => {
    const statuses = await Promise.all(
      [
        receive(request({ text: 'bonjour à tous' }), env(), tools()),
        receive(request({ text: 'bonjour à tous', challenge: 't' }), env(), tools(false)),
        receive(request({ text: 'bonjour', challenge: 't' }, 'https://elsewhere.example'), env(), tools()),
        receive(request({ text: 'a'.repeat(401), challenge: 't' }), env(), tools()),
        receive(request({ text: 'a', challenge: 't', padding: 'a'.repeat(9000) }), env(), tools()),
      ].map(async (answer) => (await answer).status),
    );

    expect(statuses).toEqual([401, 401, 403, 400, 400]);
  });

  it('opens a session from the proof alone, and reads nothing', async () => {
    const opened = await receive(request({ challenge: 't' }), env(false), tools());
    const refused = await receive(request({ challenge: 't' }), env(), tools(false));

    expect([opened.status, refused.status]).toEqual([200, 401]);
    expect(Object.keys((await opened.json()) as object)).toEqual(['session']);
  });

  it('stops at the limit', async () => {
    expect((await receive(request({ text: 'je vends au Togo', challenge: 't' }), env(false), tools())).status).toBe(429);
  });
});
