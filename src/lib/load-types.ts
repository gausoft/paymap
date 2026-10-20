import type { Issue } from './dataset-types';

/** Where a load reads from, and where it reports what went wrong. */
export interface LoadContext {
  root: string;
  issues: Issue[];
}
