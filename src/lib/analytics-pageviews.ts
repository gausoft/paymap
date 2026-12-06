import type { SendPayload } from './analytics-types';

/** Query parameters that carry what a visitor typed, kept out of every address the counter stores. */
const TYPED_PARAMETERS = ['q'];

/** The site's own host, when the counter does not say which one it is on. */
const OWN_HOST = 'paymap.africa';

/** The path of the last pageview kept, for the page now open. */
let lastPath: string | null = null;

/**
 * Asked by the counter before each send. The catalogue rewrites its address on every keystroke,
 * which the counter would read as a new page each time: a pageview that only changes the query
 * of the page already counted is dropped. What was typed never travels in an address, and a page
 * that sent the visitor here is kept by its host and path only.
 */
export function keepPageview(type: string, payload: SendPayload): SendPayload | false {
  const clean = withoutTyped(payload);

  if (type !== 'event' || payload.name !== undefined) return clean;

  const path = pathOf(clean.url);
  if (path === lastPath) return false;

  lastPath = path;

  return clean;
}

function withoutTyped(payload: SendPayload): SendPayload {
  const clean: SendPayload = { ...payload };

  if (typeof payload.url === 'string') clean.url = pageAddress(payload.url);
  if (typeof payload.referrer === 'string') clean.referrer = referrerAddress(payload.referrer, typeof payload.hostname === 'string' ? payload.hostname : OWN_HOST);

  return clean;
}

/** An address of this site without the parameters that carry typed text. */
function pageAddress(address: string): string {
  const url = parse(address);
  if (url === null) return address;

  TYPED_PARAMETERS.forEach((name) => url.searchParams.delete(name));

  return `${url.pathname}${url.search}${url.hash}`;
}

/** The page the visitor came from: ours without typed text, any other by host and path only. */
function referrerAddress(address: string, ownHost: string): string {
  const url = parse(address);
  if (address === '' || url === null) return address;

  if (url.hostname !== ownHost) return `${url.origin}${url.pathname}`;

  TYPED_PARAMETERS.forEach((name) => url.searchParams.delete(name));

  return `${url.origin}${url.pathname}${url.search}${url.hash}`;
}

function pathOf(address: string | undefined): string {
  return parse(address ?? '')?.pathname ?? address ?? '';
}

function parse(address: string): URL | null {
  try {
    return new URL(address, `https://${OWN_HOST}`);
  } catch {
    return null;
  }
}
