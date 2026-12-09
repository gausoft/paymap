import { z } from 'zod';

import { FAMILIES, LIFECYCLES, RECORD_STATUSES } from './constants';
import { countryCodeSchema, isoDateSchema, slugSchema, webUrlSchema } from './primitives';
import {
  capabilitySchema,
  coverageSchema,
  feeSchema,
  incidentSchema,
  integrationSchema,
  licenceSchema,
  onboardingSchema,
  operationsSchema,
  registerAbsenceSchema,
  settlementSchema,
} from './provider-parts';
import { sourceKeySchema, sourceSchema } from './source';
import { sourcedFact } from './sourced-fact';

/**
 * One provider: `data/providers/<slug>.json`, or the themed files of `data/providers/<slug>/`.
 *
 * Editorial fields (name, website, families, summary, integration.docs_url)
 * need no source. Every other claim, including lifecycle, headquarters and
 * parent, points to an entry of `sources`. See ADR 0002.
 */
export const providerSchema = z
  .strictObject({
    $schema: z.string().optional(),
    slug: slugSchema,
    name: z.string().min(1),
    /** How the name reads where room is short, such as a phone row. Editorial. */
    short_name: z.string().min(1).max(16).optional(),
    status: z.enum(RECORD_STATUSES),
    verified_at: isoDateSchema.optional(),
    /** Omitted means active. Any other state is a sourced claim. */
    lifecycle: sourcedFact(z.enum(LIFECYCLES).exclude(['active'])).optional(),
    families: z.array(z.enum(FAMILIES)).min(1),
    website: webUrlSchema,
    headquarters: sourcedFact(countryCodeSchema).optional(),
    /** Slug of the provider that owns this one. */
    parent: sourcedFact(slugSchema).optional(),
    /** Editorial. Must not assert anything absent from the sourced fields. */
    summary: z.string().min(1).max(280).optional(),
    /** A dated warning shown at the top of the sheet. The text states its own date. */
    notice: sourcedFact(z.string().min(1).max(280)).optional(),
    sources: z.record(sourceKeySchema, sourceSchema),
    coverage: z.array(coverageSchema).default([]),
    capabilities: z.array(capabilitySchema).default([]),
    licences: z.array(licenceSchema).default([]),
    not_found_in: z.array(registerAbsenceSchema).default([]),
    fees: z.array(feeSchema).default([]),
    settlements: z.array(settlementSchema).default([]),
    integration: integrationSchema.default({}),
    onboarding: onboardingSchema.default({}),
    operations: operationsSchema.default({}),
    incidents: z.array(incidentSchema).default([]),
  })
  .refine((provider) => provider.status === 'draft' || provider.verified_at !== undefined, {
    message: 'A verified provider needs `verified_at`',
    path: ['verified_at'],
  });

export type Provider = z.infer<typeof providerSchema>;
