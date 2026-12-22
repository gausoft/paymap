/** The one key the visitor's traces live under. Bump the version when the shape changes. */
export const MEMORY_KEY = 'paymap.memory.v1';

/** Most searches kept, oldest dropped first. */
export const MAX_SEARCHES = 20;

/** A trace older than this is forgotten the next time memory is read. */
export const KEPT_DAYS = 30;

export const DAY_MS = 24 * 60 * 60 * 1000;
