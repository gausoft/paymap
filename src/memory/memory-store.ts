import { MEMORY_KEY } from './memory-constants';
import type { Memory } from './memory-types';
import { EMPTY_MEMORY, parseMemory, withoutExpired } from './search-history';

/** What the visitor's device remembers, without the traces that expired. Empty where storage is refused. */
export function readMemory(now: number = Date.now()): Memory {
  const storage = browserStorage();

  if (storage === null) return EMPTY_MEMORY;

  try {
    return withoutExpired(parseMemory(storage.getItem(MEMORY_KEY)), now);
  } catch {
    return EMPTY_MEMORY;
  }
}

/** Keeps a memory on the device. Where storage is refused or full, the site works the same and forgets. */
export function writeMemory(memory: Memory): void {
  const storage = browserStorage();

  if (storage === null) return;

  try {
    storage.setItem(MEMORY_KEY, JSON.stringify(memory));
  } catch {
    // Nothing is kept this time.
  }
}

/** Forgets everything the site kept about the visitor. */
export function eraseMemory(): void {
  try {
    browserStorage()?.removeItem(MEMORY_KEY);
  } catch {
    // Nothing was kept.
  }
}

function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
