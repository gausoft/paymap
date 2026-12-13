import { ASPECTS, INTENTS, type ModelReading } from '../model-types';
import { CONDITION_IDS, type ConditionId } from '../types';

/** A reading received from the service or kept in the browser, or `null` when it is not one. */
export function decodeModelReading(raw: unknown): ModelReading | null {
  if (typeof raw !== 'object' || raw === null || !('intent' in raw) || !('country' in raw) || !('methods' in raw) || !('wanted' in raw)) return null;

  const intent = INTENTS.find((known) => known === raw.intent);
  const { country, methods, wanted } = raw;
  if (intent === undefined || (country !== null && typeof country !== 'string') || !Array.isArray(methods) || !Array.isArray(wanted)) return null;

  return {
    intent,
    country,
    methods: strings(methods),
    wanted: wanted.filter((id): id is ConditionId => CONDITION_IDS.some((known) => known === id)),
    services: 'services' in raw ? strings(raw.services) : [],
    terms: 'terms' in raw ? strings(raw.terms) : [],
    aspect: 'aspect' in raw ? (ASPECTS.find((known) => known === raw.aspect) ?? null) : null,
  };
}

function strings(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.filter((item): item is string => typeof item === 'string') : [];
}
