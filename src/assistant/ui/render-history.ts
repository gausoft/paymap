import type { AssistantStrings } from '../../i18n/assistant-types';
import { escapeHtml } from './format';
import type { Conversation } from './history-types';

/** Conversations offered on the home screen, to pick one up again. */
const RECENT_ON_HOME = 3;

const CROSS = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l7 7M10.5 3.5l-7 7"/></svg>';

const ARROW = '<svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h10M10 5l4 4-4 4"/></svg>';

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

/** A few recent conversations under the home input, so a returning visitor finds them. */
export function recentHtml(t: AssistantStrings, conversations: readonly Conversation[]): string {
  const links = conversations
    .slice(0, RECENT_ON_HOME)
    .map((conversation) => `<button class="as-link as-resume" type="button" data-conversation="${escapeHtml(conversation.id)}"><span>${escapeHtml(conversation.title)}</span>${ARROW}</button>`);

  return links.length === 0 ? '' : `<span class="lab">${escapeHtml(t.history.resume)}</span>${links.join('')}`;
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
