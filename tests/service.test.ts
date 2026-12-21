import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { isHuman } from '../service/challenge';
import { MAX_ATTEMPTS, MAX_BODY } from '../service/constants';
import { network } from '../service/network';
import { receive } from '../service/receive';
import { senderDigest } from '../service/sender';
import { Store } from '../service/store';
import type { Database, Environment, Statement, Tools } from '../service/types';
import { migrate } from './helpers/migrations';

const NOW = new Date('2026-12-03T09:00:00Z');
const ID = '6f1d5f0e-5b0a-4c57-9a3e-0f6f0b1c2d3e';
const REPORT = { service: ['some-provider'], topic: ['fees'], value: ['2 %'], source: ['example.com/pricing'], linked: ['no'], email: ['someone@example.com'], licence: ['yes'] };
const SUGGESTION = { name: ['Example Pay'], website: ['example.com'], family: ['unknown'], countries: ['SN', 'TG'], methods: ['card'], links: ['example.com/a\nexample.com/b'], linked: ['yes'], licence: ['yes'] };

let sqlite: DatabaseSync;
let env: Environment;

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  migrate(sqlite);
  env = { DB: database(sqlite), TURNSTILE_SECRET: 'secret', SENDER_KEY: 'key', CHALLENGE_HOST: 'paymap.africa' };
});

describe('receiving a contribution', () => {
  it('keeps the e-mail apart from the answers', async () => {
    expect(await post({ answers: REPORT })).toBe(201);

    const [row] = rows();
    expect(row).toMatchObject({ id: ID, kind: 'report', locale: 'fr', email: 'someone@example.com', status: 'pending', received_at: NOW.toISOString(), decided_at: null });
    expect(String(row?.['answers'])).not.toContain('someone@example.com');
  });

  it('keeps a suggestion without an e-mail', async () => {
    expect(await post({ kind: 'suggest', answers: SUGGESTION })).toBe(201);
    expect(rows()).toMatchObject([{ kind: 'suggest', email: null, answers: JSON.stringify(SUGGESTION) }]);
  });

  it('keeps an identifier in one form', async () => {
    await post({ id: ID.toUpperCase(), answers: REPORT });
    await post({ id: ID, answers: REPORT });

    expect(rows()).toMatchObject([{ id: ID }]);
  });

  it('drops the name of someone who did not ask to be named', async () => {
    await post({ answers: { ...REPORT, credit_name: ['Awa'] } });

    expect(String(rows()[0]?.['answers'])).not.toContain('Awa');
  });

  it('counts a form sent twice once, even with a spent challenge', async () => {
    expect(await post({ answers: REPORT })).toBe(201);
    expect(await post({ answers: REPORT }, { human: false })).toBe(201);
    expect(rows()).toHaveLength(1);
  });

  it('accepts the day it already is east of here, and no later', async () => {
    const late = new Date('2026-12-03T20:00:00Z');

    expect(await post({ answers: { ...REPORT, seen_on: ['2026-12-04'] } }, { now: late })).toBe(201);
    expect(await post({ answers: { ...REPORT, seen_on: ['2026-12-05'] } }, { now: late })).toBe(400);
  });
});

describe('limiting a sender', () => {
  it('lets no more through when requests come together', async () => {
    const store = new Store(env.DB);
    const results = await Promise.all(Array.from({ length: MAX_ATTEMPTS * 2 }, () => store.allowAttempt('sender', NOW)));

    expect(results.filter(Boolean)).toHaveLength(MAX_ATTEMPTS);
  });

  it.each([
    ['203.0.113.5', '203.0.113.5'],
    ['2001:db8:1:2::1', '2001:db8:1:2::/64'],
    ['2001:DB8:1:2:aaaa:bbbb:cccc:dddd', '2001:db8:1:2::/64'],
    ['2001:db8::1', '2001:db8:0:0::/64'],
    ['::1', '0:0:0:0::/64'],
    ['::ffff:203.0.113.5', '203.0.113.5'],
  ])('knows %s as %s', (address, expected) => {
    expect(network(address)).toBe(expected);
  });
});

describe('refusing a contribution', () => {
  it.each([
    ['an unfinished form', { answers: { ...REPORT, value: [] } }],
    ['a missing licence', { answers: { ...REPORT, licence: undefined } }],
    ['an unsafe link', { answers: { ...REPORT, source: ['javascript:alert(1)'] } }],
    ['an unknown field', { answers: { ...REPORT, extra: ['x'] } }],
    ['a service that is not a slug', { answers: { ...REPORT, service: ['../etc'] } }],
    ['fields of the other form', { kind: 'suggest', answers: REPORT }],
    ['an unknown language', { locale: 'de', answers: REPORT }],
    ['a missing challenge', { challenge: '', answers: REPORT }],
    ['an identifier that is not one', { id: '1', answers: REPORT }],
  ])('refuses %s', async (_name, body) => {
    expect(await post(body)).toBe(400);
    expect(rows()).toHaveLength(0);
  });

  it('refuses a robot', async () => {
    expect(await post({ answers: REPORT }, { human: false })).toBe(403);
    expect(rows()).toHaveLength(0);
  });

  it('refuses another site, another method, another format and another address', async () => {
    expect(await post({ answers: REPORT }, { origin: 'https://elsewhere.example' })).toBe(403);
    expect(await post({ answers: REPORT }, { type: 'text/plain' })).toBe(415);
    expect((await receive(new Request('https://paymap.africa/api/contributions'), env, tools())).status).toBe(405);
    expect((await receive(new Request('https://paymap.africa/api/other', { method: 'POST' }), env, tools())).status).toBe(404);
  });

  it('refuses a body that is too large or is not JSON', async () => {
    expect(await post('x'.repeat(MAX_BODY + 1))).toBe(400);
    expect(await post('{')).toBe(400);
  });

  it('slows a flood down, one sender at a time', async () => {
    for (let sent = 0; sent < MAX_ATTEMPTS; sent += 1) await post({ answers: REPORT }, { human: false });

    expect(await post({ answers: REPORT })).toBe(429);
    expect(await post({ answers: REPORT }, { address: '198.51.100.7' })).toBe(201);
    expect(await post({ id: ID.replace('6f', '7a'), answers: REPORT }, { now: new Date(NOW.getTime() + 3_600_001) })).toBe(201);
  });
});

describe('personal data', () => {
  it('never keeps an address', async () => {
    await post({ answers: REPORT });

    const [attempt] = sqlite.prepare('SELECT sender FROM attempts').all();
    expect(attempt?.['sender']).toBe(await senderDigest('203.0.113.5', 'key'));
    expect(attempt?.['sender']).not.toContain('203.0.113.5');
    expect(await senderDigest('203.0.113.5', 'other')).not.toBe(attempt?.['sender']);
  });

  it('erases an e-mail 30 days after the decision, and nothing else', async () => {
    await post({ answers: REPORT });
    const store = new Store(env.DB);
    const after = (days: number): Date => new Date(NOW.getTime() + days * 86_400_000);

    await store.erase(after(90));
    expect(rows()[0]?.['email']).toBe('someone@example.com');

    sqlite.prepare("UPDATE contributions SET status = 'refused', reason = 'other', decided_at = ?").run(NOW.toISOString());
    await store.erase(after(29));
    expect(rows()[0]?.['email']).toBe('someone@example.com');

    await store.erase(after(30));
    expect(rows()).toMatchObject([{ email: null, status: 'refused' }]);
  });

  it('erases an e-mail 180 days after it came, decided or not', async () => {
    await post({ answers: REPORT });
    const store = new Store(env.DB);

    await store.erase(new Date(NOW.getTime() + 179 * 86_400_000));
    expect(rows()[0]?.['email']).toBe('someone@example.com');

    await store.erase(new Date(NOW.getTime() + 180 * 86_400_000));
    expect(rows()).toMatchObject([{ email: null, status: 'pending' }]);
  });

  it('erases a proof of use with the e-mail, as received and as corrected, and keeps the rest', async () => {
    await post({ answers: REPORT });
    const kept = JSON.stringify({ service: ['example'], story: ['Two payouts came late.'] });
    const full = JSON.stringify({ service: ['example'], story: ['Two payouts came late.'], proof: ['https://example.com/shop'] });
    sqlite.prepare('UPDATE contributions SET email = NULL, answers = ?, edited = ?').run(full, full);
    const store = new Store(env.DB);

    await store.erase(new Date(NOW.getTime() + 179 * 86_400_000));
    expect(rows()).toMatchObject([{ answers: full, edited: full }]);

    await store.erase(new Date(NOW.getTime() + 180 * 86_400_000));
    expect(rows()).toMatchObject([{ answers: kept, edited: kept }]);
  });

  it('refuses a decision without its date, or with a date it cannot compare', async () => {
    await post({ answers: REPORT });

    expect(() => sqlite.exec("UPDATE contributions SET status = 'refused'")).toThrow();
    expect(() => sqlite.exec("UPDATE contributions SET status = 'refused', decided_at = datetime('now')")).toThrow();
  });

  it('forgets senders after a day', async () => {
    await post({ answers: REPORT });
    await new Store(env.DB).erase(new Date(NOW.getTime() + 86_400_000));

    expect(sqlite.prepare('SELECT * FROM attempts').all()).toHaveLength(0);
  });
});

describe('the challenge', () => {
  const check = { secret: 'secret', host: 'paymap.africa', token: 'token', address: '203.0.113.5' };
  const answering = (body: unknown): void => void vi.stubGlobal('fetch', async () => Response.json(body));

  afterEach(() => vi.unstubAllGlobals());

  it('accepts a person on our own pages only', async () => {
    answering({ success: true, hostname: 'paymap.africa' });
    expect(await isHuman(check)).toBe(true);

    answering({ success: true, hostname: 'elsewhere.example' });
    expect(await isHuman(check)).toBe(false);

    answering({ success: false, hostname: 'paymap.africa' });
    expect(await isHuman(check)).toBe(false);
  });

  it('takes an unreachable or unreadable checker for a no', async () => {
    answering('unexpected');
    expect(await isHuman(check)).toBe(false);

    vi.stubGlobal('fetch', async () => Promise.reject(new Error('offline')));
    expect(await isHuman(check)).toBe(false);
  });
});

interface PostOptions {
  readonly human?: boolean;
  readonly now?: Date;
  readonly origin?: string;
  readonly type?: string;
  readonly address?: string;
}

async function post(body: string | Readonly<Record<string, unknown>>, options: PostOptions = {}): Promise<number> {
  const text = typeof body === 'string' ? body : JSON.stringify({ id: ID, kind: 'report', locale: 'fr', challenge: 'token', ...body });
  const headers = { Origin: options.origin ?? 'https://paymap.africa', 'Content-Type': options.type ?? 'application/json', 'CF-Connecting-IP': options.address ?? '203.0.113.5' };
  const response = await receive(new Request('https://paymap.africa/api/contributions', { method: 'POST', headers, body: text }), env, tools(options));

  return response.status;
}

function tools({ human = true, now = NOW }: PostOptions = {}): Tools {
  return { now: () => now, isHuman: async () => human };
}

function rows(): Record<string, SQLInputValue>[] {
  return sqlite.prepare('SELECT * FROM contributions').all() as Record<string, SQLInputValue>[];
}

/** The same calls as D1, on a real SQLite in memory. */
function database(inner: DatabaseSync): Database {
  const statement = (query: string, values: readonly (string | number | null)[]): Statement => ({
    bind: (...next) => statement(query, next),
    run: async () => inner.prepare(query).run(...values),
    first: async () => inner.prepare(query).get(...values) ?? null,
    all: async () => ({ results: inner.prepare(query).all(...values) }),
  });

  return { prepare: (query) => statement(query, []) };
}
