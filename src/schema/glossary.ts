import { z } from 'zod';

import { FAMILIES, GLOSSARY_ICONS, GLOSSARY_TONES } from './constants';
import { isoDateSchema, slugSchema, webUrlSchema } from './primitives';

/** What a term says in one language. */
const glossaryTextSchema = z.strictObject({
  name: z.string().min(1),
  /** Other names readers meet for the same thing, shown under the name. */
  alias: z.string().min(1).optional(),
  definition: z.string().min(1),
  /** Completes "For example," so it starts in lower case. */
  example: z.string().min(1).optional(),
});

/** One term. `family` borrows the icon and colours of a provider family; the other terms name an `icon`. */
export const glossaryTermSchema = z
  .strictObject({
    /** Anchor of the term on the page, the same in every language. Never renamed once published. */
    id: slugSchema,
    icon: z.enum(GLOSSARY_ICONS).optional(),
    family: z.enum(FAMILIES).optional(),
    en: glossaryTextSchema,
    fr: glossaryTextSchema,
    /** Words the search accepts for this term, in any language, without being shown. */
    keywords: z.array(z.string().min(1)).optional(),
    /** Expected when the definition states facts about a named institution or standard. */
    sources: z.array(z.strictObject({ url: webUrlSchema, observed_at: isoDateSchema })).min(1).optional(),
    updated_at: isoDateSchema,
  })
  .refine((term) => (term.icon === undefined) !== (term.family === undefined), { message: 'Give either an icon or a family' });

/** A section of the glossary: `data/glossary/<id>.json`. */
export const glossaryGroupSchema = z.strictObject({
  id: slugSchema,
  order: z.int().positive(),
  tone: z.enum(GLOSSARY_TONES),
  name: z.strictObject({ en: z.string().min(1), fr: z.string().min(1) }),
  terms: z.array(glossaryTermSchema).min(1),
});

export type GlossaryTerm = z.infer<typeof glossaryTermSchema>;
export type GlossaryGroup = z.infer<typeof glossaryGroupSchema>;
