import type { Report } from './dataset-types';
import { technicalLinkReason } from './technical-link';

const WHOLE_URL = /^https?:\/\/\S+$/i;

/**
 * Every link a record carries (sources, documentation, website, status page,
 * archived copies) leads to a page a person can read, never to a machine file.
 */
export function checkReadableLinks(record: unknown, report: Report): void {
  walkLinks(record, '', report);
}

function walkLinks(value: unknown, path: string, report: Report): void {
  if (typeof value === 'string') {
    reportTechnicalLink(value, path, report);
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((item, index) => walkLinks(item, join(path, String(index)), report));
    return;
  }

  if (value === null || typeof value !== 'object') return;

  for (const [key, child] of Object.entries(value)) {
    walkLinks(child, join(path, key), report);
  }
}

function reportTechnicalLink(text: string, path: string, report: Report): void {
  if (!WHOLE_URL.test(text)) return;

  const reason = technicalLinkReason(text);

  if (reason === null) return;

  report(path, `${subject(path)} ${text} is not a page to read (${reason}): readable page required, not a machine file`);
}

/** `sources.pricing.url` is named by its source identifier, any other field by its path. */
function subject(path: string): string {
  const source = /^sources\.([^.]+)\.(url|archived_url)$/.exec(path);

  return source === null ? `Link "${path}"` : `Source "${source[1]}"`;
}

function join(path: string, key: string): string {
  return path === '' ? key : `${path}.${key}`;
}
