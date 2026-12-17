// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';

import { decodeConversations } from '../src/assistant/ui/conversation-decode';
import { ConversationStore } from '../src/assistant/ui/conversation-store';
import type { Conversation, KeyValueStorage } from '../src/assistant/ui/history-types';
import { ChatHistory } from '../src/assistant/ui/chat-history';
import { dayGroup, historyHtml, listHtml, recentHtml } from '../src/assistant/ui/render-history';
import { assistantStrings } from '../src/i18n/assistant';

class MemoryStorage implements KeyValueStorage {
  readonly items = new Map<string, string>();

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
}

class FullStorage extends MemoryStorage {
  override setItem(): void {
    throw new Error('QuotaExceededError');
  }
}

const conversation = (id: string, updated: number, title = `Conversation ${id}`): Conversation => ({
  id,
  title,
  updated,
  turns: [
    { kind: 'message', text: title, at: updated },
    { kind: 'choice', question: 'methods', values: ['wallet.wave'], at: updated },
    { kind: 'skip', question: 'amount', at: updated },
  ],
});

const t = assistantStrings('fr');

describe('conversations kept in the browser', () => {
  it('lists the most recent first and replaces a conversation saved again', () => {
    const store = new ConversationStore(new MemoryStorage());

    store.save(conversation('a', 1));
    store.save(conversation('b', 3));
    store.save({ ...conversation('a', 5), title: 'Renamed' });

    expect(store.all().map(({ id, title }) => `${id}:${title}`)).toEqual(['a:Renamed', 'b:Conversation b']);
  });

  it('keeps fifty at most, dropping the oldest', () => {
    const store = new ConversationStore(new MemoryStorage());

    for (let i = 0; i < 55; i += 1) store.save(conversation(String(i), i));

    expect(store.all()).toHaveLength(50);
    expect(store.get('0')).toBeUndefined();
    expect(store.get('54')).toBeDefined();
  });

  it('forgets a removed conversation', () => {
    const store = new ConversationStore(new MemoryStorage());

    store.save(conversation('a', 1));
    store.remove('a');

    expect(store.all()).toEqual([]);
  });

  it('keeps nothing, without failing, when the browser refuses storage', () => {
    expect(() => new ConversationStore(new FullStorage()).save(conversation('a', 1))).not.toThrow();
    expect(new ConversationStore(null).all()).toEqual([]);
  });

  it('starts empty when what is stored cannot be read', () => {
    const storage = new MemoryStorage();

    storage.setItem('paymap.assistant.conversations.v1', '{not json');

    expect(new ConversationStore(storage).all()).toEqual([]);
  });
});

describe('reading stored conversations', () => {
  it('reads back what was written', () => {
    const written = [conversation('a', 1)];

    expect(decodeConversations(JSON.parse(JSON.stringify(written)))).toEqual(written);
  });

  it('leaves out an entry written in another shape', () => {
    const raw = [conversation('a', 1), { id: 'b', title: 'x', updated: 2, turns: [{ kind: 'unknown', at: 2 }] }, 'text', null];

    expect(decodeConversations(raw).map(({ id }) => id)).toEqual(['a']);
  });

  it('leaves out a conversation with no step, and a choice that does not say which question it answered', () => {
    const empty = { id: 'b', title: 'x', updated: 2, turns: [] };
    const unanswered = { id: 'c', title: 'x', updated: 2, turns: [{ kind: 'choice', values: ['CI'], at: 2 }] };
    const unknown = { id: 'd', title: 'x', updated: 2, turns: [{ kind: 'skip', question: 'colour', at: 2 }] };

    expect(decodeConversations([empty, unanswered, unknown])).toEqual([]);
  });
});

describe('the list of conversations', () => {
  const now = new Date(2026, 11, 5, 21, 0);

  it('sorts by calendar day: today, yesterday, earlier', () => {
    expect(dayGroup(new Date(2026, 11, 5, 0, 1).getTime(), now)).toBe(0);
    expect(dayGroup(new Date(2026, 11, 4, 23, 59).getTime(), now)).toBe(1);
    expect(dayGroup(new Date(2026, 11, 3, 12, 0).getTime(), now)).toBe(2);
  });

  it('shows only the groups that have a conversation, and marks the open one', () => {
    const html = historyHtml(t, [conversation('a', now.getTime()), conversation('b', new Date(2026, 10, 1).getTime())], 'a', now);

    expect(html).toContain('Aujourd’hui');
    expect(html).not.toContain('Hier');
    expect(html).toContain('Plus ancien');
    expect(html).toMatch(/data-conversation="a" aria-current="true"/u);
  });

  it('escapes what the visitor typed', () => {
    const html = historyHtml(t, [conversation('a', now.getTime(), '<img src=x onerror=alert(1)>')], null, now) + recentHtml(t, [conversation('a', 1, '<b>x</b>')]);

    expect(html).not.toContain('<img');
    expect(html).not.toContain('<b>x');
  });

  it('offers the other conversations only when there are some', () => {
    const many = ['a', 'b', 'c', 'd'].map((id, i) => conversation(id, i));

    expect(recentHtml(t, many)).toContain('3 autres discussions');
    expect(recentHtml(t, many.slice(0, 2))).toContain('1 autre discussion');
    expect(recentHtml(t, many.slice(0, 1))).not.toContain('data-action="others"');
  });

  it('lists every conversation with a way back', () => {
    const html = listHtml(t, [conversation('a', 0), conversation('b', 0, '<b>x</b>')], 3 * 3_600_000);

    expect(html.match(/data-conversation=/gu)).toHaveLength(2);
    expect(html).toContain('il y a 3 heures');
    expect(html).toContain('data-action="others-back"');
    expect(html).not.toContain('<b>x</b>');
  });

  it('shows one conversation on the home screen, and nothing when there is none', () => {
    const many = ['a', 'b', 'c', 'd'].map((id, i) => conversation(id, i));

    expect(recentHtml(t, many).match(/data-conversation=/gu)).toHaveLength(1);
    expect(recentHtml(t, [])).toBe('');
  });
});

describe('the same conversation open in two tabs', () => {
  it('leaves each tab with what it chose', () => {
    const store = new ConversationStore(new MemoryStorage());
    store.save(conversation('a', 1));
    const [one, two] = [new ChatHistory(document.createElement('div'), t, store), new ChatHistory(document.createElement('div'), t, store)];
    one.select('a');
    two.select('a');

    two.record({ kind: 'choice', question: 'country', values: ['SN'], at: 2 }, 'x');
    one.record({ kind: 'choice', question: 'country', values: ['CI'], at: 3 }, 'x');

    const [mine, theirs] = store.all();
    expect(mine?.id).not.toBe('a');
    expect(mine?.turns.at(-1)).toMatchObject({ values: ['CI'] });
    expect(mine?.turns).toHaveLength(4);
    expect(theirs?.id).toBe('a');
    expect(theirs?.turns.at(-1)).toMatchObject({ values: ['SN'] });
  });
});
