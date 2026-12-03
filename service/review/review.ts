import type { Answers } from '../../src/contribute/types';
import { contributeStrings } from '../../src/i18n/translate';
import { answerErrors, readAnswers } from '../read-submission';
import type { Database } from '../types';
import { EDITABLE, REASONS, STATUSES } from './constants';
import { issueMarker, issueText } from './issue-text';
import { entryPage, listPage, messagePage } from './pages';
import { ReviewStore } from './review-store';
import { TEXTS } from './texts';
import type { Directory, Entry, Notice, ReviewTools } from './types';

const ENTRY_PATH = /^\/c\/([0-9a-f-]{36})$/i;

const MAX_FORM = 65_536;

/** The private space of the maintainer: reads, corrects, sends to check, refuses. Nothing is published here. */
export async function review(request: Request, db: Database, tools: ReviewTools): Promise<Response> {
  if (!(await tools.admits(request))) return page(messagePage(TEXTS.closed), 403);

  const url = new URL(request.url);
  if (request.method === 'GET' && url.pathname.startsWith('/review/')) return tools.asset(request);

  const store = new ReviewStore(db);
  const id = ENTRY_PATH.exec(url.pathname)?.[1];
  if (request.method === 'GET' && url.pathname === '/') return showList(url, store, tools);
  if (id === undefined) return page(messagePage(TEXTS.missing), 404);

  const entry = await store.find(id);
  if (entry === null) return page(messagePage(TEXTS.missing), 404);
  if (request.method === 'GET') return showEntry(entry, url, tools);
  if (request.method !== 'POST') return page(messagePage(TEXTS.missing), 405);
  if (request.headers.get('Origin') !== url.origin) return page(messagePage(TEXTS.closed), 403);
  if (Number(request.headers.get('Content-Length') ?? Infinity) > MAX_FORM) return page(messagePage(TEXTS.missing), 413);

  return decide(await request.formData(), entry, store, tools);
}

async function showList(url: URL, store: ReviewStore, tools: ReviewTools): Promise<Response> {
  const status = STATUSES.find((known) => known === url.searchParams.get('list')) ?? 'pending';
  const [entries, counts, directory, notice] = await Promise.all([store.list(status), store.counts(), tools.directory(), doneNotice(url, store, tools)]);

  return page(listPage({ status, entries, counts, notice }, directory, tools, tools.now()));
}

async function doneNotice(url: URL, store: ReviewStore, { repoUrl }: ReviewTools): Promise<Notice | null> {
  const done = url.searchParams.get('done');
  if (done === 'refused' || done === 'published') return { tone: 'ok', title: TEXTS.done[done], text: '' };
  if (done === 'moved') return failure(TEXTS.moved);
  if (done !== 'sent') return null;

  const issue = (await store.find(url.searchParams.get('id') ?? ''))?.issue ?? null;

  return { tone: 'ok', title: TEXTS.done.sent, text: TEXTS.sentText, ...(issue === null ? {} : { link: { href: `${repoUrl}/issues/${issue}`, label: TEXTS.onGitHub } }) };
}

async function showEntry(entry: Entry, url: URL, tools: ReviewTools, notice: Notice | null = null, status = 200): Promise<Response> {
  if (entry.status !== 'pending') return goTo(`/?list=${entry.status}`);

  const saved: Notice | null = url.searchParams.get('done') === 'saved' ? { tone: 'ok', title: TEXTS.done.saved, text: '' } : null;

  return page(entryPage(entry, await tools.directory(), tools, notice ?? saved), status);
}

async function decide(form: FormData, entry: Entry, store: ReviewStore, tools: ReviewTools): Promise<Response> {
  const { id } = entry;
  const now = tools.now();
  const action = form.get('action');

  if (action === 'publish') return goTo((await store.publish(id, now)) ? '/?list=checking&done=published' : '/?done=moved');
  if (action === 'refuse') {
    const reason = REASONS.find((known) => known === form.get('reason'));

    return goTo(reason !== undefined && (await store.refuse(id, reason, now)) ? '/?done=refused' : '/?done=moved');
  }
  if (action !== 'save' && action !== 'send') return page(messagePage(TEXTS.missing), 400);

  const corrected = readAnswers(entry.kind, withEdits(entry, form));
  const errors = corrected === null ? [{ code: 'too_long' } as const] : answerErrors(entry.kind, corrected, now);
  if (corrected === null || errors.length > 0) {
    const messages = [...new Set(errors.map(({ code }) => contributeStrings('fr').common.errors[code]))].join(' ');
    const kept: Entry = { ...entry, answers: corrected ?? entry.answers };

    return showEntry(kept, new URL('https://review.invalid/'), tools, { tone: 'bad', title: TEXTS.invalid, text: messages }, 422);
  }

  const changed = !same(corrected, entry.received);
  const edited = changed ? corrected : null;
  if (action === 'save') return goTo((await store.edit(id, edited, now)) ? `/c/${id}?done=saved` : '/?done=moved');

  // Read first: the reservation below is short.
  const directory = await tools.directory();
  if (!(await store.claim(id, edited, now))) return goTo('/?done=moved');

  return sendToCheck({ ...entry, answers: corrected, edited: changed }, directory, store, tools);
}

async function sendToCheck(entry: Entry, directory: Directory, store: ReviewStore, tools: ReviewTools): Promise<Response> {
  const issue = await tools.openIssue(issueText(entry, directory), issueMarker(entry.id));
  if (issue === null) {
    await store.release(entry.id);

    return showEntry(entry, new URL('https://review.invalid/'), tools, failure(TEXTS.failed), 502);
  }

  return goTo((await store.toChecking(entry.id, issue, tools.now())) ? `/?done=sent&id=${entry.id}` : '/?done=moved');
}

/** The received answers, with the fields the maintainer may correct taken from the form. */
function withEdits(entry: Entry, form: FormData): Answers {
  const answers: Record<string, readonly string[]> = { ...entry.received };
  for (const field of EDITABLE[entry.kind]) {
    if (field === 'credit_name' && entry.received['credit']?.[0] !== 'yes') continue;
    if (field === 'shown' && entry.received['shown'] === undefined) continue;

    const values = clean(form.getAll(field).filter((value) => typeof value === 'string'));
    if (values.length > 0) answers[field] = values;
    else delete answers[field];
  }

  return answers;
}

function same(a: Answers, b: Answers): boolean {
  const ordered = (answers: Answers): string => JSON.stringify(Object.entries(answers).map(([field, values]) => [field, clean(values).sort()] as const).filter(([, values]) => values.length > 0).sort(([x], [y]) => x.localeCompare(y)));

  return ordered(a) === ordered(b);
}

/** Values as they are compared and kept: browsers send other line endings than they show. */
function clean(values: readonly string[]): string[] {
  return values.map((value) => value.trim().replace(/\r\n/g, '\n')).filter(Boolean);
}

function failure([title, text]: readonly [string, string]): Notice {
  return { tone: 'bad', title, text };
}

function goTo(path: string): Response {
  return new Response(null, { status: 303, headers: { Location: path, 'Cache-Control': 'no-store' } });
}

function page(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; img-src https://paymap.africa https://cdn.jsdelivr.net; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      'Referrer-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
