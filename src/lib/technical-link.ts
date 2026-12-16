const TECHNICAL_EXTENSION = /\.(md|markdown|txt|json|xml|ya?ml|csv)$/i;
const TECHNICAL_PATH = /\/llms|openapi|swagger/i;
const API_HOST = /^api\./i;

/**
 * Why a link is a machine file rather than a page a person reads, or null when it is fine.
 * Only the host and the path count: a query or a fragment is ignored, a PDF is accepted,
 * and `/api/` or `.html` inside a path says nothing.
 */
export function technicalLinkReason(url: string): string | null {
  const parsed = parseUrl(url);

  if (parsed === null) return null;

  if (API_HOST.test(parsed.hostname)) return `host "${parsed.hostname}" is an API host`;

  const extension = TECHNICAL_EXTENSION.exec(parsed.pathname);

  if (extension !== null) return `"${extension[0]}" is a machine file extension`;

  const marker = TECHNICAL_PATH.exec(parsed.pathname);

  if (marker !== null) return `the path contains "${marker[0].replace('/', '')}", a machine description`;

  return null;
}

function parseUrl(url: string): URL | null {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}
