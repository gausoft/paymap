import { methodKey, parseMethodKey } from '../../lib/offer-match';
import type { MethodChoice } from '../../lib/offer-types';
import type { AssistantPayload } from '../payload-types';
import type { ConditionId, Criteria, QuestionId } from '../types';

/**
 * What a typed message adds. A new country starts its methods and amount over: they belong to the
 * country. Otherwise methods add up, and a brand replaces its bare kind ("mobile money", then
 * "Orange Money").
 */
export function merged(criteria: Criteria, reading: Criteria): Criteria {
  const moved = reading.country !== null && reading.country !== criteria.country;
  const methods = withoutBareKinds(moved ? reading.methods : [...criteria.methods, ...reading.methods]);

  return {
    country: reading.country ?? criteria.country,
    methods,
    amount: reading.amount ?? (moved ? null : criteria.amount),
    wanted: [...new Set([...criteria.wanted, ...reading.wanted])],
  };
}

function withoutBareKinds(methods: readonly MethodChoice[]): MethodChoice[] {
  const unique = [...new Map(methods.map((method) => [methodKey(method), method])).values()];

  return unique.filter((method) => method.brand !== undefined || !unique.some((other) => other.kind === method.kind && other.brand !== undefined));
}

/** What a chosen answer sets: a new country starts its methods and amount over. */
export function answered(criteria: Criteria, question: QuestionId, values: readonly string[], payload: AssistantPayload): Criteria {
  const [value = ''] = values;

  if (question === 'country') {
    return value === criteria.country ? criteria : { ...criteria, country: value, methods: [], amount: null };
  }
  if (question === 'methods') return { ...criteria, methods: values.map(parseMethodKey).filter((method): method is MethodChoice => method !== null) };

  if (question === 'amount') {
    const currency = payload.display.countries.find((country) => country.code === criteria.country)?.currency ?? '';

    return { ...criteria, amount: { amount: Number(value), currency } };
  }

  const condition: ConditionId = question === 'profile' ? 'individuals' : (question as ConditionId);
  const wants = question === 'profile' ? value === 'individual' : value === 'yes';

  return wants ? { ...criteria, wanted: [...new Set([...criteria.wanted, condition])] } : criteria;
}
