import { first } from '../../src/contribute/validate';
import { STATUSES } from './constants';
import { moment } from './dates';
import { experienceAbout, experienceParts, ratingsLine } from './experience-parts';
import { areaField, choiceField, countriesField, methodsField, nameField, shown, textField, valueField } from './fields';
import { html, type Html } from './html';
import { disc, drawing, logo, nameOf, noticeBox } from './parts';
import { ASK, TEXTS } from './texts';
import type { Directory, Entry, Notice, ReviewTools, Status } from './types';

type Links = Pick<ReviewTools, 'siteUrl' | 'repoUrl'>;

export interface ListView {
  readonly status: Status;
  readonly entries: readonly Entry[];
  readonly counts: Readonly<Record<Status, number>>;
  readonly notice: Notice | null;
}

/** The lists: to read, being checked, published, refused. */
export function listPage(view: ListView, directory: Directory, links: Links, now: Date): string {
  const { status, entries, counts, notice } = view;
  const tabs = STATUSES.map((key) => html`<a href="${key === 'pending' ? '/' : `/?list=${key}`}" ${key === status && html`class="on" aria-current="page"`}>${TEXTS.tabs[key]} ${['pending', 'checking'].includes(key) && html`<b>${counts[key]}</b>`}</a>`);
  const items = entries.map((entry) => (status === 'pending' ? pendingItem(entry, directory, links, now) : decidedItem(entry, directory, links, now)));
  const [title, text] = TEXTS.empty[status];
  const body = items.length > 0 ? html`<div class="list">${items}</div>` : html`<section class="nothing">${drawing('check')}<h2>${title}</h2><p>${text}</p></section>`;

  return frame(html`${notice && noticeBox(notice)}<div class="head"><h1>${TEXTS.tabs[status]}</h1><nav class="tabs" aria-label="Propositions">${tabs}</nav></div>${body}`);
}

/** One contribution. Every value is corrected where it is read. */
export function entryPage(entry: Entry, directory: Directory, links: Links, notice: Notice | null): string {
  const main = entry.kind === 'report' ? reportParts(entry, directory, links) : entry.kind === 'experience' ? experienceParts(entry, directory, links.siteUrl) : suggestParts(entry, directory, links);

  return frame(html`<a class="back" href="/"><i>←</i> ${TEXTS.tabs.pending}</a>${notice && noticeBox(notice)}<form class="grid" method="post" action="/c/${entry.id}" data-form><div class="main">${main}${personParts(entry, directory)}</div>${decision()}</form>`);
}

export function messagePage(text: string): string {
  return frame(html`<section class="nothing">${drawing('lock')}<h1>${text}</h1></section>`);
}

function frame(body: Html): string {
  return html`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${TEXTS.title}</title><link rel="stylesheet" href="/review/review.css"><script src="/review/review.js" defer></script></head><body><header class="bar"><a class="brand" href="/"><span class="mark" aria-hidden="true"></span><span>Pay<em>map</em></span></a><span class="tag">${drawing('lock')}${TEXTS.private}</span><a class="out" href="/cdn-cgi/access/logout">${TEXTS.signOut}</a></header><main>${body}</main></body></html>`.text;
}

function pendingItem(entry: Entry, directory: Directory, links: Links, now: Date): Html {
  return html`<a class="item" href="/c/${entry.id}">${logo(entry, directory, links.siteUrl)}<span class="m"><strong>${nameOf(entry, directory)}</strong><span class="s">${about(entry)}</span></span><span class="v">${change(entry)}</span><span class="w">${entry.edited && html`<span class="chip ok">${TEXTS.editedByYou}</span>`}${moment(entry.receivedAt, now)}</span><i>→</i></a>`;
}

function decidedItem(entry: Entry, directory: Directory, links: Links, now: Date): Html {
  const when = entry.status === 'published' ? `${TEXTS.publishedAt} · ${moment(entry.publishedAt ?? '', now)}` : `${entry.status === 'refused' ? TEXTS.refusedAt : TEXTS.sentAt} · ${moment(entry.decidedAt ?? '', now)}`;
  const reason = entry.reason === null ? '' : ` · ${TEXTS.reasons[entry.reason]}`;
  const issue = entry.issue !== null && html`<a class="open" href="${links.repoUrl}/issues/${entry.issue}" target="_blank" rel="noreferrer">${TEXTS.onGitHub} <i>→</i></a>`;
  const publish = entry.status === 'checking' && html`<form method="post" action="/c/${entry.id}"><button class="btn ok small" name="action" value="publish">${drawing('tick')}${TEXTS.publish}</button></form>`;

  return html`<article class="card"><div class="top">${logo(entry, directory, links.siteUrl)}<span class="m"><strong>${nameOf(entry, directory)}</strong><span class="s">${about(entry)}</span></span><span class="v">${change(entry)}</span>${issue}</div>${track(entry.status)}<div class="foot"><span class="s">${when}${reason}${entry.edited && ` · ${TEXTS.editedByYou}`}</span>${publish}</div></article>`;
}

function track(status: Status): Html {
  const { received, checking, published, refused } = TEXTS.steps;
  const step = (look: string, icon: 'tick' | 'clock' | 'alert', label: string): Html => html`<li class="${look}">${drawing(icon)}${label}</li>`;
  if (status === 'refused') return html`<ol class="track">${step('past', 'tick', received)}${step('bad', 'alert', refused)}</ol>`;

  const done = status === 'published';

  return html`<ol class="track">${step('past', 'tick', received)}${step(done ? 'past' : 'on', done ? 'tick' : 'clock', checking)}${step(done ? 'past' : '', done ? 'tick' : 'clock', published)}</ol>`;
}

function about(entry: Entry): string {
  if (entry.kind === 'suggest') return `${TEXTS.newProvider} · ${familyOf(entry)}`;
  if (entry.kind === 'experience') return `${TEXTS.experience} · ${experienceAbout(entry.answers)}`;

  return [shown(entry.answers, 'topic'), place(entry)].filter(Boolean).join(' · ');
}

function familyOf(entry: Entry): string {
  return first(entry.answers, 'family') === 'unknown' ? TEXTS.unknownFamily : shown(entry.answers, 'family');
}

function change(entry: Entry): Html {
  if (entry.kind === 'suggest') return html`${TEXTS.countries(entry.answers['countries']?.length ?? 0)}`;
  if (entry.kind === 'experience') return html`${ratingsLine(entry.answers)}`;

  const before = first(entry.answers, 'shown_rate');

  return html`${before !== '' && html`<s>${before}</s> <i>→</i> `}<b>${first(entry.answers, 'value')}</b>`;
}

function place(entry: Entry): string {
  return first(entry.answers, 'shown').split(' · ').slice(0, 2).join(', ');
}

function reportParts(entry: Entry, directory: Directory, links: Links): Html {
  const slug = first(entry.answers, 'service');
  const before = first(entry.answers, 'shown_rate');
  const sheet = directory.has(slug) && html`<a class="open" href="${links.siteUrl}/fr/providers/${slug}" target="_blank" rel="noreferrer">${TEXTS.sheet} <i>→</i></a>`;

  return html`<section class="hero"><div class="top">${logo(entry, directory, links.siteUrl)}<span class="m"><h1>${nameOf(entry, directory)}</h1><span class="s">${place(entry)}</span></span>${sheet}</div><div class="tiles">${before !== '' && html`<div class="tile old"><span class="cap">${TEXTS.before}</span><s>${before}</s></div><i>→</i>`}${valueField(entry)}</div></section>
    ${first(entry.received, 'shown') !== '' && textField(entry, { field: 'shown', label: TEXTS.shown, icon: 'percent', tone: 'money' })}
    ${textField(entry, { field: 'source', label: TEXTS.source, icon: 'link', tone: 'rules' })}
    <div class="two">${choiceField(entry, { field: 'topic', label: TEXTS.topic, icon: 'ask', tone: 'plain' }, 'topic')}${textField(entry, { field: 'seen_on', label: TEXTS.seenOn, icon: 'clock', tone: 'methods' }, 'date')}</div>`;
}

function suggestParts(entry: Entry, directory: Directory, links: Links): Html {
  return html`<section class="hero"><div class="top">${logo(entry, directory, links.siteUrl)}<span class="m">${nameField(entry)}<span class="s">${TEXTS.newProvider}</span></span></div>${countriesField(entry)}${methodsField(entry)}</section>
    <div class="two">${textField(entry, { field: 'website', label: TEXTS.website, icon: 'globe', tone: 'methods' })}${choiceField(entry, { field: 'family', label: TEXTS.family, icon: 'shop', tone: 'actors' }, 'family')}</div>
    ${areaField(entry, { field: 'links', label: TEXTS.links, icon: 'link', tone: 'rules' })}`;
}

function personParts(entry: Entry, directory: Directory): Html {
  const named = first(entry.answers, 'credit') === 'yes';
  const tie = first(entry.answers, 'linked') === 'yes' ? TEXTS.linked : TEXTS.notLinked;
  const person = named ? textField(entry, { field: 'credit_name', label: `${TEXTS.credit} · ${tie}`, icon: 'user', tone: 'actors' }) : html`<div class="row">${disc('user', 'actors')}<span class="m"><span class="cap">${tie}</span><b>${TEXTS.anonymous}</b></span></div>`;
  const ask = entry.email !== null && html`<a class="open" href="${mailto(entry, entry.email, directory)}">${TEXTS.ask} <i>→</i></a>`;

  return html`${person}<div class="row">${disc('mail', 'methods')}<span class="m"><span class="cap">${entry.email === null ? TEXTS.noEmail : TEXTS.emailKept}</span>${entry.email !== null && html`<b>${entry.email}</b>`}</span>${ask}</div>`;
}

function mailto(entry: Entry, email: string, directory: Directory): string {
  const { subject, body } = ASK[entry.locale];
  const text = body.replace('{name}', () => nameOf(entry, directory));

  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
}

function decision(): Html {
  const reasons = Object.entries(TEXTS.reasons).map(([key, label], index) => html`<label class="reason"><input type="radio" name="reason" value="${key}" ${index === 0 && html`checked`}>${label}</label>`);

  return html`<aside class="side"><h2>${TEXTS.decision}</h2><ul><li>${drawing('tick')}${TEXTS.sendTask}</li><li>${drawing('tick')}${TEXTS.sendSheet}</li><li>${drawing('lock')}${TEXTS.sendPrivate}</li></ul><button class="btn ok" name="action" value="send">${drawing('check')}${TEXTS.send}</button><button class="btn plain" name="action" value="save" data-save>${TEXTS.save}</button><details class="refuse"><summary class="btn bad">${TEXTS.refuse}</summary><fieldset><legend>${TEXTS.why}</legend>${reasons}<button class="btn badfull" name="action" value="refuse">${TEXTS.confirmRefuse}</button></fieldset></details></aside>`;
}

