import type { AssistantStrings } from '../../i18n/assistant-types';
import { escapeHtml } from './format';
import type { Conversation } from './history-types';

const CROSS = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7"/></svg>';

const FORWARD = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 9h13M11 4.5 15.5 9 11 13.5"/></svg>';

const BACK = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15.5 9h-13M7 4.5 2.5 9 7 13.5"/></svg>';

/** The side list: conversations under Today, Yesterday and Earlier, the open one marked. */
export function historyHtml(t: AssistantStrings, conversations: readonly Conversation[], current: string | null, now: Date): string {
  const groups: Array<[string, Conversation[]]> = [
    [t.today, []],
    [t.history.yesterday, []],
    [t.history.earlier, []],
  ];

  for (const conversation of conversations) groups[dayGroup(conversation.updated, now)]?.[1].push(conversation);

  return groups
    .filter(([, list]) => list.length > 0)
    .map(([label, list]) => `<span class="lab as-day">${escapeHtml(label)}</span>${list.map((conversation) => rowHtml(t, conversation, conversation.id === current)).join('')}`)
    .join('');
}

/** The last conversation as a card on the home screen, with a way to the others when there are some. */
export function recentHtml(t: AssistantStrings, conversations: readonly Conversation[], now: number = Date.now()): string {
  const [last] = conversations;
  if (last === undefined) return '';

  const when = ago(t, last, now);
  const others = conversations.length - 1;
  const more = others === 0 ? '' : `<button class="as-more" type="button" data-action="others">${escapeHtml(t.history.others(others))}${FORWARD}</button>`;

  return (
    more +
    `<button class="as-card" type="button" data-conversation="${escapeHtml(last.id)}">` +
    `<span class="as-card-text"><span class="as-card-meta">${escapeHtml(t.history.last)} · ${escapeHtml(when)}</span><b>${escapeHtml(last.title)}</b></span>` +
    `<span class="as-card-go">${escapeHtml(t.history.resume)}</span></button>`
  );
}

/** Every conversation, one row each, shown in place of the suggestions. */
export function listHtml(t: AssistantStrings, conversations: readonly Conversation[], now: number = Date.now()): string {
  const rows = conversations.map(
    (conversation) =>
      `<button class="as-line" type="button" data-conversation="${escapeHtml(conversation.id)}">` +
      `<span class="as-line-text"><b>${escapeHtml(conversation.title)}</b><span>${escapeHtml(ago(t, conversation, now))}</span></span>${FORWARD}</button>`,
  );

  return (
    `<div class="as-list-head"><button class="as-back" type="button" data-action="others-back" aria-label="${escapeHtml(t.history.back)}">${BACK}</button>` +
    `<b>${escapeHtml(t.history.label)}</b></div>${rows.join('')}`
  );
}

function ago(t: AssistantStrings, conversation: Conversation, now: number): string {
  return t.history.ago(Math.max(0, Math.floor((now - conversation.updated) / 60_000)));
}

/** 0 for today, 1 for yesterday, 2 for anything older, by calendar day. */
export function dayGroup(updated: number, now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1).getTime();

  if (updated >= today) return 0;

  return updated >= yesterday ? 1 : 2;
}

function rowHtml(t: AssistantStrings, conversation: Conversation, open: boolean): string {
  const id = escapeHtml(conversation.id);
  const title = escapeHtml(conversation.title);
  const current = open ? ' aria-current="true"' : '';

  return (
    `<div class="conv-row${open ? ' on' : ''}"><button class="conv" type="button" data-conversation="${id}"${current}>${title}</button>` +
    `<button class="conv-x" type="button" data-delete="${id}" aria-label="${escapeHtml(t.history.remove(conversation.title))}">${CROSS}</button></div>`
  );
}
