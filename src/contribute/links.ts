import type { Topic } from './types';

/** Report form opened about a provider, and about one subject when the link sits in a section of its sheet. */
export function reportPath(slug: string, topic?: Topic): string {
  const query = new URLSearchParams({ provider: slug, ...(topic === undefined ? {} : { topic }) });

  return `${REPORT_PATH}?${query}`;
}

/** Site paths, without locale prefix, of the guided forms. */
export const REPORT_PATH = '/contribute/report';

export const SUGGEST_PATH = '/contribute/suggest';
