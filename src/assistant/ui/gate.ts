import { PREVIEW_KEY, PREVIEW_PARAMETER } from '../constants';
import type { KeyValueStorage } from './history-types';

/**
 * Whether this browser previews the assistant while it is closed to the public. A link with
 * `?assistant=on` turns the preview on and it is remembered. This hides, it does not protect.
 */
export function previews(search: string, storage: KeyValueStorage | null): boolean {
  const asked = new URLSearchParams(search).get(PREVIEW_PARAMETER);

  try {
    if (asked === 'on') storage?.setItem(PREVIEW_KEY, '1');
    if (asked === 'off') storage?.setItem(PREVIEW_KEY, '');

    return asked === 'on' || (asked !== 'off' && storage?.getItem(PREVIEW_KEY) === '1');
  } catch {
    return asked === 'on';
  }
}
