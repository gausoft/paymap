import { z } from 'zod';

import { ASPECTS, INTENTS, type ModelReading } from '../../src/assistant/model-types';
import { CONDITION_IDS, type ConditionId } from '../../src/assistant/types';
import { COUNTRY_CODES, METHOD_IDS, TERM_IDS } from './prompt';

/** The two shapes Workers AI answers with, depending on the model. */
const envelope = z.union([z.object({ response: z.unknown() }), z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) })]);

const names = z.array(z.string().max(60)).max(8);

const answer = z.object({ intent: z.enum(INTENTS), country: z.string().nullable(), methods: names, wanted: names, services: names, terms: names, aspect: z.string().nullable() });

/** What the model said, kept only when it names things the site knows. Anything else is dropped. */
export function decode(output: unknown): ModelReading | null {
  const outer = envelope.safeParse(output);
  if (!outer.success) return null;

  const content = 'response' in outer.data ? outer.data.response : outer.data.choices[0]?.message.content;
  const inner = answer.safeParse(typeof content === 'string' ? parseJson(content) : content);
  if (!inner.success) return null;

  const { intent, country, methods, wanted, services, terms, aspect } = inner.data;

  return {
    intent,
    services,
    terms: terms.filter((term) => TERM_IDS.has(term)),
    aspect: ASPECTS.find((known) => known === aspect) ?? null,
    country: country !== null && COUNTRY_CODES.has(country) ? country : null,
    methods: methods.filter((method) => METHOD_IDS.has(method)),
    wanted: wanted.filter((id): id is ConditionId => (CONDITION_IDS as readonly string[]).includes(id)),
  };
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
