import type { AssistantStrings } from '../../i18n/assistant-types';
import type { ConversationStore } from './conversation-store';
import type { Conversation, Turn } from './history-types';
import { historyHtml, listHtml, recentHtml } from './render-history';
import { RECORDED_EVENT, rememberConversation, resumableId } from './resume';

/**
 * The conversations of one page: the one open, the side list, the few offered on the home screen,
 * and on phones the panel that shows the list over the conversation.
 */
export class ChatHistory {
  private current: Conversation | null = null;

  constructor(
    private readonly root: HTMLElement,
    private readonly t: AssistantStrings,
    private readonly store: ConversationStore,
  ) {}

  /** Adds a step to the open conversation, starting one titled `title` when none is open. */
  record(turn: Turn, title: string): void {
    const base = this.ownConversation(title);

    this.current = { ...base, updated: turn.at, turns: [...base.turns, turn] };
    this.store.save(this.current);
    rememberConversation(this.current.id);
    this.render();
    this.root.dispatchEvent(new CustomEvent(RECORDED_EVENT, { bubbles: true }));
  }

  /** The conversation to add to. One that another tab has taken elsewhere is left to it, and this tab goes on in a copy. */
  private ownConversation(title: string): Conversation {
    if (this.current === null) return { id: newId(), title, updated: 0, turns: [] };

    const kept = this.store.get(this.current.id);
    const diverged = kept !== undefined && JSON.stringify(kept.turns) !== JSON.stringify(this.current.turns);

    return diverged ? { ...this.current, id: newId() } : this.current;
  }

  /** The conversation the visitor left a moment ago, if any. */
  resumable(): string | null {
    return resumableId(this.store.all(), Date.now());
  }

  /** Makes a kept conversation the open one. One deleted meanwhile, in another tab, changes nothing. */
  select(id: string): Conversation | undefined {
    const found = this.store.get(id);

    this.show(false);
    if (found === undefined) return undefined;

    this.current = found;
    rememberConversation(id);
    this.render();

    return found;
  }

  isOpen(id: string): boolean {
    return this.current?.id === id;
  }

  /** Forgets a conversation; says whether it was the one open. */
  remove(id: string): boolean {
    const open = this.current?.id === id;

    this.store.remove(id);
    if (open) this.current = null;
    if (open) rememberConversation(null);
    this.render();

    return open;
  }

  /** No conversation open: the next message starts a new one. */
  close(): void {
    this.current = null;
    rememberConversation(null);
    this.render();
  }

  render(): void {
    const all = this.store.all();
    const list = this.root.querySelector<HTMLElement>('[data-history]');
    const recent = this.root.querySelector<HTMLElement>('[data-recent]');

    const others = this.root.querySelector<HTMLElement>('[data-others]');

    this.listOthers(false);
    if (others !== null) others.innerHTML = listHtml(this.t, all);
    if (list !== null) list.innerHTML = historyHtml(this.t, all, this.current?.id ?? null, new Date());
    if (recent !== null) {
      recent.innerHTML = recentHtml(this.t, all);
      recent.hidden = all.length === 0;
    }
  }

  /** On the home screen, the list of conversations takes the place of the suggestions. */
  listOthers(open: boolean): void {
    const list = this.root.querySelector<HTMLElement>('[data-others]');
    if (list === null) return;

    list.hidden = !open;
    this.root.querySelector('[data-home]')?.classList.toggle('as-listing', open);
  }

  /** Opens or leaves that list on the visitor's request, and takes the focus along. */
  browseOthers(open: boolean): void {
    this.listOthers(open);
    this.root.querySelector<HTMLElement>(open ? '[data-action="others-back"]' : '[data-action="others"]')?.focus({ preventScroll: true });
  }

  /** On phones, the list opens over the conversation and closes once one is picked. */
  show(open: boolean): void {
    this.root.querySelector('.as-frame')?.classList.toggle('show-side', open);
    this.root.querySelector('[data-action="history"]')?.setAttribute('aria-expanded', String(open));
  }

  shown(): boolean {
    return this.root.querySelector('.as-frame')?.classList.contains('show-side') === true;
  }
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
