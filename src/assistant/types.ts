import type { FeeRule, Money, Quote } from '../lib/fee-quote-types';
import type { MethodChoice } from '../lib/offer-types';
import type { Provider } from '../schema/provider';

/** What a sheet says about a condition. Unknown is never a yes and never a no. */
export const ANSWERS = ['yes', 'partial', 'no', 'unknown'] as const;

export type Answer = (typeof ANSWERS)[number];

/** Conditions the assistant asks about. `individuals` also leaves out services when the visitor has no company; the others rank. Country and payment methods are not here: they decide who is in. */
export const CONDITION_IDS = ['individuals', 'sandbox', 'automatic_settlement', 'public_docs', 'signed_webhook', 'official_sdk'] as const;

export type ConditionId = (typeof CONDITION_IDS)[number];

/** How a sheet answers one condition, in one country. */
export interface ConditionDeclaration {
  readonly id: ConditionId;
  /** Search features whose words ask for this condition. */
  readonly features: readonly string[];
  readonly answer: (provider: Provider, country: string) => Answer;
}

/** What each condition gets from a sheet, in one country. */
export type ConditionAnswers = Readonly<Record<ConditionId, Answer>>;

/** One verified provider, reduced to what the assistant reads. Small enough to ship to the browser. */
export interface AssistantService {
  readonly slug: string;
  readonly name: string;
  /** `COUNTRY:method` pairs it collects with, as in `offerKeys`. */
  readonly offers: readonly string[];
  readonly fees: readonly FeeRule[];
  /** Answers by country code, for the countries it collects in. */
  readonly answers: Readonly<Record<string, ConditionAnswers>>;
}

/**
 * What a visitor asked for so far. `country` and `methods` decide. `wanted` ranks, except
 * `individuals`: a visitor who says they have no company is never shown a service requiring one.
 */
export interface Criteria {
  readonly country: string | null;
  readonly methods: readonly MethodChoice[];
  readonly amount: Money | null;
  readonly wanted: readonly ConditionId[];
}

export interface MethodQuote {
  readonly method: MethodChoice;
  readonly quote: Quote | null;
}

/** A service in the answer: how many conditions it meets, what it says on each, and its fees. */
export interface Placement {
  readonly service: AssistantService;
  readonly met: number;
  readonly total: number;
  readonly answers: ReadonlyArray<{ readonly id: ConditionId; readonly answer: Answer }>;
  /** Methods asked that it does not take in the country, when none takes them all. */
  readonly missing: readonly MethodChoice[];
  readonly quotes: readonly MethodQuote[];
}

/**
 * The answer, in three groups. `all`: every method taken and every wanted condition a sourced yes.
 * `toConfirm`: every method taken, no sourced no, at least one unknown. `partial`: a method missing,
 * or at least one sourced no or partial answer.
 */
export interface Findings {
  /** Services that take the country, the most methods asked, and open to the visitor's profile. */
  readonly candidates: number;
  readonly methodsAsked: number;
  readonly methodsMet: number;
  /** Services left out because the visitor has no company and they require one. */
  readonly companiesOnly: number;
  readonly all: readonly Placement[];
  readonly toConfirm: readonly Placement[];
  readonly partial: readonly Placement[];
}

/** The two ways in: someone who sells online, or a developer who integrates. */
export const PATHS = ['seller', 'developer'] as const;

export type AssistantPath = (typeof PATHS)[number];

/** What the assistant can ask, one question at a time. `profile` asks whether there is a company. */
export const QUESTION_IDS = ['country', 'methods', 'amount', 'profile', 'sandbox', 'automatic_settlement', 'public_docs', 'signed_webhook', 'official_sdk'] as const;

export type QuestionId = (typeof QUESTION_IDS)[number];
