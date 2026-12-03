import { readFileSync } from 'node:fs';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { admits } from '../service/review/access';
import { moment } from '../service/review/dates';
import { openIssue } from '../service/review/github';
import { html } from '../service/review/html';
import { review } from '../service/review/review';
import { ReviewStore } from '../service/review/review-store';
import type { Issue, ReviewTools } from '../service/review/types';
import type { Database, Statement } from '../service/types';

const NOW = new Date('2026-12-03T09:20:00Z');
const ID = '6f1d5f0e-5b0a-4c57-9a3e-0f6f0b1c2d3e';
const URL_BASE = 'https://review.paymap.africa';
const REPORT = { service: ['some-provider'], topic: ['fees'], shown: ['Card · Togo · 3 %'], shown_rate: ['3 %'], value: ['2 pourcent'], source: ['example.com/pricing'], linked: ['no'], credit: ['yes'], credit_name: ['Awa'], licence: ['yes'] };
const SUGGESTION = { name: ['Example Pay'], website: ['example.com'], family: ['unknown'], countries: ['SN'], methods: ['card'], links: ['example.com/a'], linked: ['yes'], licence: ['yes'] };
const FORM = { topic: 'fees', shown: 'Card · Togo · 3 %', value: '2 %', source: 'example.com/pricing', credit_name: 'Awa' };

let sqlite: DatabaseSync;
let db: Database;
let issues: Issue[];

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  sqlite.exec(readFileSync('service/migrations/0001_contributions.sql', 'utf8'));
  db = database(sqlite);
  issues = [];
});

describe('the door', () => {
  it('shows nothing to anyone else, files included', async () => {
    keep();
    for (const path of ['/', `/c/${ID}`, '/review/review.css']) {
      const response = await get(path, { admits: async () => false });

      expect(response.status).toBe(403);
      expect(await response.text()).not.toContain('someone@example.com');
    }
  });

  it('refuses a decision posted by another site', async () => {
    keep();
    expect((await post({ ...FORM, action: 'send' }, {}, 'https://elsewhere.example')).status).toBe(403);
    expect(line()).toMatchObject({ status: 'pending' });
  });

  it('lets the maintainer in with a token signed for this application', async () => {
    const { sign, jwk } = await signer();
    vi.stubGlobal('fetch', async () => Response.json({ keys: [jwk] }));
    const env = { ACCESS_TEAM: 'https://team.example', ACCESS_AUD: 'aud', REVIEWER: 'me@example.com' };
    const good = { iss: env.ACCESS_TEAM, aud: ['aud'], exp: NOW.getTime() / 1000 + 60, email: 'Me@example.com', type: 'app' };
    const enter = async (claims: object, settings = env): Promise<boolean> => admits(new Request(URL_BASE, { headers: { 'Cf-Access-Jwt-Assertion': await sign(claims) } }), settings, NOW);

    expect(await enter(good)).toBe(true);
    expect(await enter({ ...good, email: 'other@example.com' })).toBe(false);
    expect(await enter({ ...good, aud: ['other'] })).toBe(false);
    expect(await enter({ ...good, iss: 'https://other.example' })).toBe(false);
    expect(await enter({ ...good, exp: NOW.getTime() / 1000 - 1 })).toBe(false);
    expect(await enter({ ...good, nbf: NOW.getTime() / 1000 + 60 })).toBe(false);
    expect(await enter({ ...good, type: 'org' })).toBe(false);
    expect(await enter(good, { ...env, REVIEWER: '' })).toBe(false);
    expect(await admits(new Request(URL_BASE), env, NOW)).toBe(false);

    const [head, body] = (await sign(good)).split('.');
    const forged = new Request(URL_BASE, { headers: { 'Cf-Access-Jwt-Assertion': `${head}.${body}.${btoa('forged')}` } });
    expect(await admits(forged, env, NOW)).toBe(false);
  });
});

describe('reading', () => {
  it('lists what waits, with the French time and the known name', async () => {
    keep();
    const page = await (await get('/')).text();

    expect(page).toContain('Some Provider');
    expect(page).toContain('Aujourd’hui à 08h05');
    expect(page).not.toContain('someone@example.com');
  });

  it('never lets a visitor write markup', async () => {
    keep({ ...REPORT, value: ['<script>alert(1)</script>'], credit_name: ['"><img src=x>'] });
    for (const path of ['/', `/c/${ID}`]) {
      const page = await (await get(path)).text();

      expect(page).not.toContain('<script>alert');
      expect(page).not.toContain('<img src=x');
    }
    expect(html`${'<b>'}${html`<i>`}${false}`.text).toBe('&#60;b&#62;<i>');
  });

  it('shows everything the public issue will say', async () => {
    keep({ ...REPORT, shown: ['Card · Togo · 3 % · hidden words'] });
    expect(await (await get(`/c/${ID}`)).text()).toContain('hidden words');
  });

  it('opens no unsafe link', async () => {
    keep({ ...REPORT, source: ['javascript:alert(1)'] });
    expect(await (await get(`/c/${ID}`)).text()).not.toContain('href="javascript');
  });

  it('writes hours and days the French way', () => {
    expect(moment('2026-12-02T07:11:00.000Z', NOW)).toBe('Hier à 07h11');
    expect(moment('2026-10-28T07:11:00.000Z', NOW)).toBe('28 octobre à 07h11');
    expect(moment('2025-10-28T07:11:00.000Z', NOW)).toBe('28 octobre 2025 à 07h11');
  });
});

describe('correcting', () => {
  it('keeps the correction beside what was received', async () => {
    keep();
    expect((await post({ ...FORM, action: 'save' })).headers.get('Location')).toBe(`/c/${ID}?done=saved`);

    expect(line()['answers']).toContain('2 pourcent');
    expect(line()['edited']).toContain('2 %');
    expect(line()).toMatchObject({ status: 'pending' });
  });

  it('does not take stray spaces for a correction', async () => {
    keep({ ...REPORT, source: [' example.com/pricing '] });
    await post({ ...FORM, value: '2 pourcent', action: 'save' });

    expect(line()['edited']).toBeNull();
  });

  it('says so when a correction has the wrong shape', async () => {
    keep();
    expect(await (await post({ ...FORM, shown: 'x'.repeat(601), action: 'save' })).text()).toContain('trop longue');
  });

  it('forgets a correction taken back', async () => {
    keep();
    await post({ ...FORM, action: 'save' });
    await post({ ...FORM, value: '2 pourcent', action: 'save' });

    expect(line()['edited']).toBeNull();
  });

  it('refuses a wrong correction, and changes nothing', async () => {
    keep();
    const response = await post({ ...FORM, source: 'javascript:alert(1)', action: 'send' });

    expect(response.status).toBe(422);
    expect(await response.text()).toContain('Adresse incomplète');
    expect(line()).toMatchObject({ status: 'pending', edited: null });
  });

  it('cannot change who the contribution is about or what the person agreed to', async () => {
    keep();
    await post({ ...FORM, service: 'other', licence: 'no', linked: 'yes', action: 'save' });

    expect(JSON.parse(String(line()['edited']))).toMatchObject({ service: ['some-provider'], licence: ['yes'], linked: ['no'] });
  });

  it('corrects countries and methods', async () => {
    keep(SUGGESTION, 'suggest');
    const body = new URLSearchParams([['name', 'Example Pay'], ['website', 'example.com'], ['family', 'wallet'], ['countries', 'SN'], ['countries', 'TG'], ['links', 'example.com/a'], ['action', 'save']]);
    await post(body);

    const edited = JSON.parse(String(line()['edited'])) as Record<string, string[]>;
    expect(edited).toMatchObject({ countries: ['SN', 'TG'], family: ['wallet'] });
    expect(edited['methods']).toBeUndefined();
  });
});

describe('deciding', () => {
  it('sends the corrected version to GitHub, without the e-mail', async () => {
    keep();
    expect((await post({ ...FORM, action: 'send' })).headers.get('Location')).toBe(`/?done=sent&id=${ID}`);

    expect(line()).toMatchObject({ status: 'checking', issue: 42, decided_at: NOW.toISOString(), claimed_at: null });
    expect(issues[0]?.title).toBe('Correction: Some Provider, Fees');
    expect(issues[0]?.body).toContain('2 %');
    expect(JSON.stringify(issues)).not.toContain('someone@example.com');
    expect(JSON.stringify(issues)).not.toContain('2 pourcent');
  });

  it('keeps a mention or an image a visitor wrote as plain text', async () => {
    keep({ ...REPORT, value: ['```\n@someone ![x](https://example.com/x.png)'] });
    await post({ ...FORM, value: '```\n@someone ![x](https://example.com/x.png)', action: 'send' });

    expect(issues[0]?.body).toContain('````text\n```\n@someone');
  });

  it('never creates two issues for two clicks', async () => {
    keep();
    await Promise.all([post({ ...FORM, action: 'send' }), post({ ...FORM, action: 'send' })]);

    expect(issues).toHaveLength(1);
  });

  it('keeps everything when GitHub does not answer, and can be tried again', async () => {
    keep();
    expect((await post({ ...FORM, action: 'send' }, { openIssue: async () => null })).status).toBe(502);
    expect(line()).toMatchObject({ status: 'pending', claimed_at: null });
    expect(line()['edited']).toContain('2 %');

    await post({ ...FORM, action: 'send' });
    expect(line()).toMatchObject({ status: 'checking' });
  });

  it('refuses with a reason, once', async () => {
    keep();
    expect((await post({ action: 'refuse', reason: 'nonsense' })).headers.get('Location')).toBe('/?done=moved');
    expect((await post({ action: 'refuse', reason: 'spam' })).headers.get('Location')).toBe('/?done=refused');
    expect((await post({ ...FORM, action: 'send' })).headers.get('Location')).toBe('/?done=moved');
    expect(line()).toMatchObject({ status: 'refused', reason: 'spam' });
    expect(issues).toHaveLength(0);
  });

  it('publishes only what was sent to check', async () => {
    keep();
    expect((await post({ action: 'publish' })).headers.get('Location')).toBe('/?done=moved');
    await post({ ...FORM, action: 'send' });
    await post({ action: 'publish' });

    expect(line()).toMatchObject({ status: 'published', published_at: NOW.toISOString() });
    expect(await (await get('/?list=published')).text()).toContain('Some Provider');
  });

  it('counts each list', async () => {
    keep();
    expect(await new ReviewStore(db).counts()).toEqual({ pending: 1, checking: 0, published: 0, refused: 0 });
  });
});

describe('GitHub', () => {
  const issue: Issue = { title: 't', body: 'b', labels: [] };

  it('finds an issue whose answer was lost instead of creating it twice', async () => {
    const fetched = vi.fn(async () => Response.json([
      { number: 9, body: '<!-- contribution x -->', author_association: 'NONE' },
      { number: 7, body: 'b <!-- contribution x -->', author_association: 'COLLABORATOR' },
    ]));
    vi.stubGlobal('fetch', fetched);

    expect(await openIssue(issue, '<!-- contribution x -->', 'a/b', 'token')).toBe(7);
    expect(fetched).toHaveBeenCalledTimes(1);
  });

  it('creates the issue with its marker', async () => {
    const bodies: string[] = [];
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      if (init.method !== 'POST') return Response.json([]);
      bodies.push(String(init.body));

      return Response.json({ number: 8 }, { status: 201 });
    });

    expect(await openIssue(issue, '<!-- m -->', 'a/b', 'token')).toBe(8);
    expect(bodies[0]).toContain('<!-- m -->');
  });

  it('takes a refusal for no answer', async () => {
    vi.stubGlobal('fetch', async () => new Response(null, { status: 403 }));
    expect(await openIssue(issue, 'm', 'a/b', 'token')).toBeNull();
  });
});

afterEach(() => vi.unstubAllGlobals());

function keep(answers: object = REPORT, kind = 'report'): void {
  sqlite.prepare('INSERT INTO contributions (id, kind, locale, answers, email, received_at) VALUES (?, ?, ?, ?, ?, ?)').run(ID, kind, 'fr', JSON.stringify(answers), 'someone@example.com', '2026-12-03T08:05:00.000Z');
}

function line(): Record<string, SQLInputValue> {
  return sqlite.prepare('SELECT * FROM contributions').get() as Record<string, SQLInputValue>;
}

async function get(path: string, replaced: Partial<ReviewTools> = {}): Promise<Response> {
  return review(new Request(`${URL_BASE}${path}`), db, { ...tools(), ...replaced });
}

async function post(fields: Record<string, string> | URLSearchParams, replaced: Partial<ReviewTools> = {}, origin = URL_BASE): Promise<Response> {
  const body = new URLSearchParams(fields).toString();
  const headers = { Origin: origin, 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': String(body.length) };

  return review(new Request(`${URL_BASE}/c/${ID}`, { method: 'POST', headers, body }), db, { ...tools(), ...replaced });
}

function tools(): ReviewTools {
  return {
    now: () => NOW,
    admits: async () => true,
    directory: async () => new Map([['some-provider', 'Some Provider']]),
    openIssue: async (issue) => {
      issues.push(issue);

      return 42;
    },
    asset: async () => new Response('asset'),
    siteUrl: 'https://paymap.africa',
    repoUrl: 'https://github.com/a/b',
  };
}

async function signer(): Promise<{ sign: (claims: object) => Promise<string>; jwk: object }> {
  const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
  const { privateKey, publicKey } = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify']);
  const encode = (value: object): string => Buffer.from(JSON.stringify(value)).toString('base64url');

  return {
    jwk: { ...(await crypto.subtle.exportKey('jwk', publicKey)), kid: 'k' },
    sign: async (claims) => {
      const text = `${encode({ alg: 'RS256', kid: 'k' })}.${encode(claims)}`;
      const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', privateKey, new TextEncoder().encode(text));

      return `${text}.${Buffer.from(signature).toString('base64url')}`;
    },
  };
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
