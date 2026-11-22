const COPY_URL = /^https?:\/\/web\.archive\.org\/web\/(\d{14})\/(https?:\/\/.+)$/;

/** An archive.org copy address, upgraded to https, or undefined for anything else. */
export function acceptCopyUrl(candidate: string): string | undefined {
  const match = COPY_URL.exec(candidate);

  return match === null ? undefined : `https://web.archive.org/web/${match[1]}/${match[2]}`;
}

/** `20261104230500` → `2026-11-04`. */
export function copyDate(copyUrl: string): string | undefined {
  const stamp = COPY_URL.exec(copyUrl)?.[1];

  return stamp === undefined ? undefined : `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
}

/** Closest copy named by the availability API answer, if any. */
export function closestCopy(answer: unknown): string | undefined {
  const url = (answer as { archived_snapshots?: { closest?: { url?: unknown; available?: unknown } } } | null)
    ?.archived_snapshots?.closest;

  if (url === undefined || url.available !== true || typeof url.url !== 'string') return undefined;

  return acceptCopyUrl(url.url);
}
