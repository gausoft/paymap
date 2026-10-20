import { z } from 'zod';

import { CONFIDENCE_LEVELS, SOURCE_KINDS } from './constants';
import { isoDateSchema, slugSchema, webUrlSchema } from './primitives';

/** Where a fact was observed, and when. Facts point to a source by its key. */
export const sourceSchema = z.strictObject({
  url: webUrlSchema,
  kind: z.enum(SOURCE_KINDS),
  observed_at: isoDateSchema,
  archived_url: webUrlSchema.optional(),
  /** Overrides the confidence implied by `kind`, e.g. an official page that contradicts itself. */
  confidence: z.enum(CONFIDENCE_LEVELS).optional(),
  note: z.string().min(1).optional(),
});

export type Source = z.infer<typeof sourceSchema>;

/** Key of an entry in the provider's `sources` map. */
export const sourceKeySchema = slugSchema;
