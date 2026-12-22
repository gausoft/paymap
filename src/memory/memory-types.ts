/** A query the visitor ran in the search window, as cleaned for keeping. */
export interface SearchTrace {
  readonly term: string;
  /** When it last ran, in milliseconds since the epoch. */
  readonly at: number;
}

/** Everything the site remembers about a visitor, on their own device only. */
export interface Memory {
  readonly searches: readonly SearchTrace[];
}
