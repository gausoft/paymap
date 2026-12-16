import { SESSION_KEPT_MS, SESSION_STORE_KEY } from '../constants';

/** Used when the browser refuses its storage: the session then lasts as long as the page. */
let held = '';

/** The session of this tab, or `''` when there is none or it is about to end. */
export function recallSession(): string {
  try {
    const [until = '', session = ''] = (sessionStorage.getItem(SESSION_STORE_KEY) ?? '').split(' ');

    return Number(until) > Date.now() ? session : held;
  } catch {
    return held;
  }
}

export function keepSession(session: string): void {
  try {
    sessionStorage.setItem(SESSION_STORE_KEY, `${Date.now() + SESSION_KEPT_MS} ${session}`);
  } catch {
    held = session;
  }
}

export function dropSession(): void {
  held = '';

  try {
    sessionStorage.removeItem(SESSION_STORE_KEY);
  } catch {
    // Storage refused: nothing was written there.
  }
}

const SKIPPED_KEY = `${SESSION_STORE_KEY}.skipped`;

/** The visitor chose to go on without the check, in this tab. */
export function keepSkip(): void {
  try {
    sessionStorage.setItem(SKIPPED_KEY, '1');
  } catch {
    // Storage refused: the choice lasts as long as the page.
  }
}

export function recallSkip(): boolean {
  try {
    return sessionStorage.getItem(SKIPPED_KEY) !== null;
  } catch {
    return false;
  }
}
