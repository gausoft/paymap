import type { SearchEntry } from './search-types';

/** Entries where every word of the query starts a word of their terms, names starting with the query first. */
export function searchEntries(entries: readonly SearchEntry[], query: string): SearchEntry[] {
  const words = normalise(query).split(/\s+/).filter(Boolean);

  if (words.length === 0) {
    return [];
  }

  const start = words.join(' ');
  const matches = entries.filter((entry) => {
    const terms = entry.terms.split(' ');

    return words.every((word) => terms.some((term) => term.startsWith(word)));
  });

  return matches.sort((a, b) => rank(a, start) - rank(b, start) || a.name.localeCompare(b.name));
}

/** Lower case without accents or apostrophes, so "cote d ivoire" finds "Côte d’Ivoire". */
export function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[’']/g, ' ')
    .toLowerCase();
}

function rank(entry: SearchEntry, start: string): number {
  return normalise(entry.name).startsWith(start) ? 0 : 1;
}
