import { cleanTerm } from '../lib/analytics';
import { DAY_MS, KEPT_DAYS, MAX_SEARCHES } from './memory-constants';
import type { Memory, SearchTrace } from './memory-types';

/** A memory with nothing in it. */
export const EMPTY_MEMORY: Memory = { searches: [] };

/**
 * The memory after a query ran: the cleaned term goes first, an earlier run of it is replaced,
 * and the list stays within its limit. A query that looks personal is not kept at all.
 */
export function withSearch(memory: Memory, query: string, now: number): Memory {
  const term = cleanTerm(query);

  if (term === null) return memory;

  const others = memory.searches.filter((trace) => trace.term !== term);

  return { ...memory, searches: [{ term, at: now }, ...others].slice(0, MAX_SEARCHES) };
}

/** The memory without one term. */
export function withoutSearch(memory: Memory, term: string): Memory {
  return { ...memory, searches: memory.searches.filter((trace) => trace.term !== term) };
}

/** The memory without the traces that outlived their time. */
export function withoutExpired(memory: Memory, now: number): Memory {
  const oldest = now - KEPT_DAYS * DAY_MS;

  return { ...memory, searches: memory.searches.filter((trace) => trace.at >= oldest) };
}

/** A stored value read back as a memory; anything unexpected is left out, never trusted. */
export function parseMemory(raw: string | null): Memory {
  if (raw === null) return EMPTY_MEMORY;

  try {
    const stored: unknown = JSON.parse(raw);
    const searches = isRecord(stored) && Array.isArray(stored['searches']) ? stored['searches'] : [];

    return { searches: searches.filter(isTrace).slice(0, MAX_SEARCHES) };
  } catch {
    return EMPTY_MEMORY;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isTrace(value: unknown): value is SearchTrace {
  return isRecord(value) && typeof value['term'] === 'string' && typeof value['at'] === 'number' && cleanTerm(value['term']) === value['term'];
}
