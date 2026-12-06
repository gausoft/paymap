import type { SendPayload } from './analytics-types';

/** Query parameters that carry what a visitor typed, kept out of every address the counter stores. */
const TYPED_PARAMETERS = ['q'];

/** The path of the last pageview kept, for the page now open. */
let lastPath: string | null = null;

/**
 * Asked by the counter before each send. The catalogue rewrites its address on every keystroke,
 * which the counter would read as a new page each time: a pageview that only changes the query
 * of the page already counted is dropped. What was typed never travels in the address.
 */
export function keepPageview(_type: string, payload: SendPayload): SendPayload | false {
  const clean = withoutTyped(payload);

  if (payload.name !== undefined) return clean;

  const path = pathOf(clean.url);
  if (path === lastPath) return false;

  lastPath = path;

  return clean;
}

function withoutTyped(payload: SendPayload): SendPayload {
  if (payload.url === undefined) return payload;

  const url = parse(payload.url);
  if (url === null) return payload;

  TYPED_PARAMETERS.forEach((name) => url.searchParams.delete(name));

  return { ...payload, url: `${url.pathname}${url.search}${url.hash}` };
}

function pathOf(address: string | undefined): string {
  return parse(address ?? '')?.pathname ?? address ?? '';
}

function parse(address: string): URL | null {
  try {
    return new URL(address, 'https://paymap.africa');
  } catch {
    return null;
  }
}
