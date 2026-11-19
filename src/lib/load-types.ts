import type { z } from 'zod';

import type { Issue } from './dataset-types';

/** Where a load reads from, and where it reports what went wrong. */
export interface LoadContext {
  root: string;
  issues: Issue[];
}

/** A list of logos: its data file, the folder under `public/` holding its files, and its schema. */
export interface LogoList<T> {
  file: string;
  dir: string;
  schema: z.ZodType<T[]>;
}
