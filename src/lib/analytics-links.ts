import { track } from './analytics';
import type { LinkEvent } from './analytics-types';

const OPEN_DATA_FOLDER = '/data/';
const OPEN_DATA_FILE = /\.(?:json|csv)$/;

/**
 * What a link is, for the counter: one that leaves the site (only the host is kept),
 * one that fetches an open data file, or neither.
 */
export function classifyLink(href: string, origin: string): LinkEvent | null {
  const url = parseUrl(href, origin);
  if (url === null || !/^https?:$/.test(url.protocol)) return null;

  if (url.origin !== origin) return { name: 'outbound_click', data: { host: url.hostname } };

  if (url.pathname.startsWith(OPEN_DATA_FOLDER) && OPEN_DATA_FILE.test(url.pathname)) {
    return { name: 'download', data: { file: url.pathname.slice(OPEN_DATA_FOLDER.length) } };
  }

  return null;
}

function parseUrl(href: string, origin: string): URL | null {
  try {
    return new URL(href, origin);
  } catch {
    return null;
  }
}

/** Counts outbound clicks and open data downloads from any link on the page, with one listener. */
export function listenToLinks(): void {
  const onClick = (event: MouseEvent): void => {
    // A right click opens a menu, it does not follow the link.
    if (event.button === 2) return;

    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (link === null) return;

    const found = classifyLink(link.getAttribute('href') ?? '', window.location.origin);
    if (found !== null) track(found.name, found.data);
  };

  document.addEventListener('click', onClick);
  document.addEventListener('auxclick', onClick);
}
