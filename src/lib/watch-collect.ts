import type { Dataset } from './dataset-types';
import type { WatchedPage } from './watch-types';

/** Every distinct page cited as a source, with the providers that cite it. Sorted by URL. */
export function collectWatchedPages(dataset: Dataset, only?: string): WatchedPage[] {
  const pages = new Map<string, WatchedPage>();

  for (const { provider } of dataset.providers) {
    if (only !== undefined && provider.slug !== only) continue;

    for (const [key, source] of Object.entries(provider.sources)) {
      const existing = pages.get(source.url);
      const citation = `${provider.slug}/${key}`;

      if (existing === undefined) {
        pages.set(source.url, { url: source.url, cited_by: [citation], observed_at: source.observed_at });
        continue;
      }

      existing.cited_by.push(citation);
      if (source.observed_at > existing.observed_at) existing.observed_at = source.observed_at;
    }
  }

  return [...pages.values()].sort((a, b) => a.url.localeCompare(b.url));
}
