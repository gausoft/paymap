import { z } from 'zod';

import { countryCodeSchema, isoDateSchema, slugSchema, webUrlSchema } from './primitives';

/**
 * A snapshot of an official register, as published by the regulator:
 * `data/registers/<name>.json`. Entries are copied as written, never fixed.
 */
export const registerSchema = z.strictObject({
  register: z.string().min(1),
  regulator: slugSchema,
  source_url: webUrlSchema,
  as_of: isoDateSchema,
  observed_at: isoDateSchema,
  entries: z
    .array(
      z.strictObject({
        country: countryCodeSchema,
        type: z.enum(['e_money_institution', 'payment_institution']),
        number: z.string().min(1).nullable(),
        holder: z.string().min(1),
        brand: z.string().min(1).nullable(),
      }),
    )
    .min(1),
});

export type Register = z.infer<typeof registerSchema>;
