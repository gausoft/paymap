import { z } from 'zod';

import { sourceKeySchema } from './source';

/** A single value backed by a source. */
export function sourcedFact<T extends z.ZodType>(value: T) {
  return z.strictObject({
    value,
    source: sourceKeySchema,
    note: z.string().min(1).optional(),
  });
}
