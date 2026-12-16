import type { ConditionId } from './types';

/** What a visitor is after. */
export const INTENTS = ['find', 'price', 'ability', 'list', 'define', 'unknown', 'off_topic', 'greet', 'thank', 'bye', 'help'] as const;

export type Intent = (typeof INTENTS)[number];

/** What is asked about a named service. */
export const ASPECTS = ['countries', 'methods', 'individuals', 'sandbox', 'webhook', 'sdk', 'api_docs', 'settlement', 'documents', 'licence', 'other'] as const;

export type Aspect = (typeof ASPECTS)[number];

/** What a language model understood from a message: names, codes and ids only, never a figure. */
export interface ModelReading {
  readonly intent: Intent;
  readonly country: string | null;
  /** Payment brand ids or method kinds. */
  readonly methods: readonly string[];
  readonly wanted: readonly ConditionId[];
  /** Payment services named, as the model spells them: matched against the sheets afterwards. */
  readonly services: readonly string[];
  /** Glossary entries asked about. */
  readonly terms: readonly string[];
  readonly aspect: Aspect | null;
}

export interface ModelMessage {
  readonly role: 'system' | 'user';
  readonly content: string;
}

export interface ModelInput {
  readonly messages: readonly ModelMessage[];
  readonly response_format: { readonly type: 'json_schema'; readonly json_schema: Readonly<Record<string, unknown>> };
  readonly max_completion_tokens: number;
  readonly temperature: number;
  readonly chat_template_kwargs?: { readonly enable_thinking: boolean };
}
