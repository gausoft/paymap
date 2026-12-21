import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { beforeEach, describe, expect, it } from 'vitest';

import { receive } from '../service/receive';
import { entryPage, listPage } from '../service/review/pages';
import { issueText } from '../service/review/issue-text';
import { ReviewStore } from '../service/review/review-store';
import type { Entry } from '../service/review/types';
import type { Database, Environment, Statement } from '../service/types';
import { migrate } from './helpers/migrations';

const NOW = new Date('2026-12-03T09:00:00Z');
const ID = '6f1d5f0e-5b0a-4c57-9a3e-0f6f0b1c2d3e';
const EXPERIENCE = {
  service: ['some-provider'],
  profile: ['agency'],
  country: ['SN'],
  period: ['over_3_years'],
  onboarding: ['4'],
  docs: ['5'],
  sandbox: ['na'],
  support: ['2'],
  payouts: ['3'],
  story: ['The account opened in two days, but payouts came late twice.'],
  proof: ['https://example.com/shop'],
  linked: ['no'],
  email: ['someone@example.com'],
  credit: ['yes'],
  credit_name: ['Awa'],
  licence: ['yes'],
};

let sqlite: DatabaseSync;
let env: Environment;

beforeEach(() => {
  sqlite = new DatabaseSync(':memory:');
  migrate(sqlite);
  env = { DB: database(sqlite), TURNSTILE_SECRET: 'secret', SENDER_KEY: 'key', CHALLENGE_HOST: 'paymap.africa' };
});

describe('receiving an experience', () => {
  it('keeps it for a maintainer, with the e-mail apart and the proof private', async () => {
    expect(await post({ answers: EXPERIENCE })).toBe(201);

    const [row] = rows();
    expect(row).toMatchObject({ id: ID, kind: 'experience', email: 'someone@example.com', status: 'pending', decided_at: null });
    expect(String(row?.['answers'])).not.toContain('someone@example.com');
    expect(String(row?.['answers'])).toContain('Awa');
  });

  it('keeps it once when it is sent twice, even with a spent challenge', async () => {
    expect(await post({ answers: EXPERIENCE })).toBe(201);
    expect(await post({ answers: EXPERIENCE }, false)).toBe(201);
    expect(rows()).toHaveLength(1);
  });

  it('keeps one without the optional answers', async () => {
    const { email, proof, credit, credit_name: name, ...bare } = EXPERIENCE;
    void [email, proof, credit, name];

    expect(await post({ answers: bare })).toBe(201);
    expect(rows()).toMatchObject([{ email: null }]);
  });

  it('drops the name of someone who did not ask to be named', async () => {
    const { credit, ...anonymous } = EXPERIENCE;
    void credit;

    await post({ answers: anonymous });

    expect(String(rows()[0]?.['answers'])).not.toContain('Awa');
  });

  it.each([
    ['an unfinished form', { ...EXPERIENCE, story: [] }],
    ['a story too short', { ...EXPERIENCE, story: ['Good'] }],
    ['a story too long', { ...EXPERIENCE, story: ['x'.repeat(2001)] }],
    ['a note out of the scale', { ...EXPERIENCE, docs: ['6'] }],
    ['a profile out of the list', { ...EXPERIENCE, profile: ['king'] }],
    ['a period out of the list', { ...EXPERIENCE, period: ['forever'] }],
    ['a country that is not a code', { ...EXPERIENCE, country: ['Senegal'] }],
    ['an unsafe proof', { ...EXPERIENCE, proof: ['javascript:alert(1)'] }],
    ['a missing licence', { ...EXPERIENCE, licence: undefined }],
    ['an unknown field', { ...EXPERIENCE, extra: ['x'] }],
    ['a service that is not a slug', { ...EXPERIENCE, service: ['../etc'] }],
    ['a proof too long', { ...EXPERIENCE, proof: [`https://example.com/${'a'.repeat(500)}`] }],
  ])('refuses %s', async (_name, answers) => {
    expect(await post({ answers })).toBe(400);
    expect(rows()).toHaveLength(0);
  });

  it('refuses fields of another form', async () => {
    expect(await post({ kind: 'report', answers: EXPERIENCE })).toBe(400);
    expect(await post({ kind: 'experience', answers: { service: ['some-provider'], topic: ['fees'], value: ['2 %'], source: ['example.com'], linked: ['no'], licence: ['yes'] } })).toBe(400);
  });

  it('refuses a robot, as the other forms do', async () => {
    expect(await post({ answers: EXPERIENCE }, false)).toBe(403);
    expect(rows()).toHaveLength(0);
  });
});

describe('the table after the migration', () => {
  it('keeps what it held and takes experiences from now on', () => {
    const before = new DatabaseSync(':memory:');
    migrate(before, { until: '0001_contributions.sql' });
    before.prepare("INSERT INTO contributions (id, kind, locale, answers, email, received_at) VALUES ('a', 'report', 'fr', '{}', 'x@example.com', '2026-12-01T08:00:00.000Z')").run();
    before.prepare("INSERT INTO contributions (id, kind, locale, answers, status, reason, received_at, decided_at) VALUES ('b', 'suggest', 'en', '{}', 'refused', 'spam', '2026-12-01T08:00:00.000Z', '2026-12-02T08:00:00.000Z')").run();
    expect(() => before.prepare("INSERT INTO contributions (id, kind, locale, answers, received_at) VALUES ('c', 'experience', 'en', '{}', '2026-12-01T08:00:00.000Z')").run()).toThrow();

    migrate(before, { after: '0001_contributions.sql' });
    const kept = before.prepare('SELECT id, kind, email, status, reason FROM contributions ORDER BY id').all();

    expect(kept).toEqual([
      { id: 'a', kind: 'report', email: 'x@example.com', status: 'pending', reason: null },
      { id: 'b', kind: 'suggest', email: null, status: 'refused', reason: 'spam' },
    ]);
    expect(() => before.prepare("INSERT INTO contributions (id, kind, locale, answers, received_at) VALUES ('c', 'experience', 'en', '{}', '2026-12-01T08:00:00.000Z')").run()).not.toThrow();
    expect(() => before.prepare("INSERT INTO contributions (id, kind, locale, answers, received_at) VALUES ('d', 'other', 'en', '{}', '2026-12-01T08:00:00.000Z')").run()).toThrow();
    expect(before.prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'contributions_by_status'").all()).toHaveLength(1);
  });
});

describe('reading an experience', () => {
  const directory = new Map([['some-provider', 'Some Provider']]);
  const links = { siteUrl: 'https://paymap.africa', repoUrl: 'https://github.com/a/b' };

  it('is found again by the review space', async () => {
    await post({ answers: EXPERIENCE });

    const [entry] = await new ReviewStore(env.DB).list('pending');

    expect(entry).toMatchObject({ kind: 'experience', email: 'someone@example.com' });
    expect(entry?.answers['story']?.[0]).toContain('payouts came late');
  });

  it('shows in the list and on its own page, with the proof kept private', async () => {
    await post({ answers: EXPERIENCE });
    const [entry] = await new ReviewStore(env.DB).list('pending');
    if (entry === undefined) throw new Error('missing');

    const list = listPage({ status: 'pending', entries: [entry], counts: { pending: 1, checking: 0, published: 0, refused: 0 }, notice: null }, directory, links, NOW);
    const page = entryPage(entry, directory, links, null);

    expect(list).toContain('Some Provider');
    expect(list).toContain('Compte 4/5');
    expect(page).toContain('Une agence ou un éditeur de logiciels');
    expect(page).toContain('Sénégal');
    expect(page).toContain('Support');
    expect(page).toContain('https://example.com/shop');
    expect(page).toContain('lue ici seulement');
  });

  it('is written for the public task without the e-mail or the proof', async () => {
    await post({ answers: EXPERIENCE });
    const [entry] = await new ReviewStore(env.DB).list('pending');
    if (entry === undefined) throw new Error('missing');

    const issue = issueText(entry as Entry, directory);

    expect(issue.title).toBe('Experience: Some Provider');
    expect(issue.labels).toEqual(['experience', 'needs review']);
    expect(issue.body).toContain('An agency or a software company');
    expect(issue.body).toContain('Senegal');
    expect(issue.body).toContain('Not concerned');
    expect(issue.body).toContain('4 out of 5');
    expect(issue.body).toContain('payouts came late');
    expect(issue.body).toContain('Awa');
    expect(issue.body).not.toContain('someone@example.com');
    expect(issue.body).not.toContain('example.com/shop');
  });
});

async function post(body: Readonly<Record<string, unknown>>, human = true): Promise<number> {
  const text = JSON.stringify({ id: ID, kind: 'experience', locale: 'fr', challenge: 'token', ...body });
  const headers = { Origin: 'https://paymap.africa', 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.5' };
  const response = await receive(new Request('https://paymap.africa/api/contributions', { method: 'POST', headers, body: text }), env, { now: () => NOW, isHuman: async () => human });

  return response.status;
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
