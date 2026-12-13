import { decodeConversations } from './conversation-decode';
import type { Conversation, KeyValueStorage } from './history-types';

const KEY = 'paymap.assistant.conversations.v1';

/** Oldest conversations go first beyond this, so storage never fills up. */
const MAX_CONVERSATIONS = 50;

/**
 * The visitor's conversations, kept in their own browser and nowhere else: no account, nothing
 * sent to a server. A browser that refuses storage (private mode, full quota) just keeps nothing.
 */
export class ConversationStore {
  constructor(private readonly storage: KeyValueStorage | null) {}

  /** Every conversation, the most recent first. */
  all(): Conversation[] {
    return this.read().sort((a, b) => b.updated - a.updated);
  }

  get(id: string): Conversation | undefined {
    return this.read().find((conversation) => conversation.id === id);
  }

  save(conversation: Conversation): void {
    const others = this.all().filter((entry) => entry.id !== conversation.id);

    this.write([conversation, ...others].slice(0, MAX_CONVERSATIONS));
  }

  remove(id: string): void {
    this.write(this.all().filter((entry) => entry.id !== id));
  }

  private read(): Conversation[] {
    try {
      return decodeConversations(JSON.parse(this.storage?.getItem(KEY) ?? '[]'));
    } catch {
      return [];
    }
  }

  private write(conversations: readonly Conversation[]): void {
    try {
      this.storage?.setItem(KEY, JSON.stringify(conversations));
    } catch {
      // Storage refused (quota, private mode): the conversation still runs, it is just not kept.
    }
  }
}
