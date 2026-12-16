import type { Conversation } from './history-types';

const CURRENT_KEY = 'paymap.assistant.current';

const OPEN_KEY = 'paymap.assistant.panel-open';

/** A conversation left longer than this is not reopened by itself: it waits in the history. */
const RESUMED_FOR_MS = 24 * 60 * 60_000;

/** Remembers which conversation this tab is in, or with `null` that it is in none. Per tab: two tabs never write to the same one by themselves. */
export function rememberConversation(id: string | null): void {
  write(() => (id === null ? sessionStorage.removeItem(CURRENT_KEY) : sessionStorage.setItem(CURRENT_KEY, id)));
}

/** The conversation to reopen after a reload, when it is recent enough. */
export function resumableId(all: readonly Conversation[], now: number): string | null {
  const id = read(() => sessionStorage.getItem(CURRENT_KEY));
  const found = all.find((conversation) => conversation.id === id);

  return found !== undefined && now - found.updated < RESUMED_FOR_MS ? found.id : null;
}

/** Whether the panel is open in this tab, so that a reload leaves it as it was. */
export function rememberPanel(open: boolean): void {
  write(() => (open ? sessionStorage.setItem(OPEN_KEY, '1') : sessionStorage.removeItem(OPEN_KEY)));
}

export function panelWasOpen(): boolean {
  return read(() => sessionStorage.getItem(OPEN_KEY)) !== null;
}

function write(change: () => void): void {
  try {
    change();
  } catch {
    // Storage refused: nothing is reopened, the assistant works the same.
  }
}

function read(get: () => string | null): string | null {
  try {
    return get();
  } catch {
    return null;
  }
}
