import type { Answer, ConditionId, QuestionId } from '../assistant/types';

/** A question as the assistant asks it. */
export interface QuestionStrings {
  readonly title: string;
  readonly hint?: string;
}

/** Labels of a condition on a service card, by answer. An unknown shows the `yes` label with a "?". */
export type ConditionLabels = Readonly<Record<Exclude<Answer, 'unknown'>, string>>;

/** A suggested first message, with the countries and payment methods drawn before it. */
export interface Suggestion {
  readonly text: string;
  /** Country codes, `CI`. */
  readonly countries: readonly string[];
  /** Payment method keys, `wallet.wave`. */
  readonly methods: readonly string[];
}

/** Every string of the assistant. One dictionary per locale implements it. */
export interface AssistantStrings {
  readonly title: string;
  readonly description: string;
  readonly hero: { readonly lead: string; readonly accent: string; readonly sub: string };
  readonly placeholder: string;
  /** The input under a conversation: short enough for one line on a phone. */
  readonly followUp: string;
  readonly send: string;
  readonly suggestions: readonly Suggestion[];
  readonly browse: { readonly label: string; readonly providers: string; readonly countries: string };
  readonly disclaimer: string;
  /** The floating button, its invitation and the panel it opens. */
  readonly launcher: {
    readonly resume: string;
    readonly name: string;
    readonly open: string;
    readonly beta: string;
    readonly invite: string;
    readonly inviteAction: string;
    readonly dismiss: string;
    readonly close: string;
    readonly fullScreen: string;
    readonly sourced: string;
    readonly placeholder: string;
    readonly loading: string;
    readonly failed: string;
  };
  /** The person check shown before the chat. */
  readonly gate: {
    readonly title: string;
    readonly text: string;
    readonly failed: string;
    readonly retry: string;
    readonly skip: string;
  };
  readonly countrySearch: { readonly placeholder: string; readonly none: string };
  readonly newChat: string;
  readonly verifiedOn: (date: string) => string;
  readonly today: string;
  /** The conversations kept in the visitor's browser. */
  readonly history: {
    readonly back: string;
    readonly others: (count: number) => string;
    readonly last: string;
    /** How long ago, from a number of minutes: "12 minutes ago". */
    readonly ago: (minutes: number) => string;
    readonly label: string;
    readonly yesterday: string;
    readonly earlier: string;
    readonly resume: string;
    readonly show: string;
    readonly remove: (title: string) => string;
  };
  readonly notRead: string;
  /** A message after the answer that changes nothing. */
  readonly nothingNew: string;
  /** What the assistant says it is doing while it works, one line at a time. */
  readonly thinking: {
    readonly read: string;
    readonly search: (country: string, count: number) => string;
    readonly fees: (amount: string) => string;
    readonly compare: string;
  };
  readonly questions: Readonly<Record<QuestionId, QuestionStrings>>;
  readonly options: {
    readonly individual: string;
    readonly company: string;
    readonly important: string;
    readonly whatever: string;
  };
  readonly confirm: (count: number) => string;
  readonly skip: string;
  readonly showAnswer: (count: number) => string;
  readonly showAnyway: string;
  readonly found: (count: number, inCountry: string) => string;
  readonly conditions: Readonly<Record<ConditionId, ConditionLabels>>;
  readonly answer: {
    readonly some: (count: number, inCountry: string, names: string) => string;
    readonly none: (count: number, inCountry: string) => string;
    readonly fewMethods: (inCountry: string) => string;
    readonly nothing: (inCountry: string) => string;
    readonly onlyCompanies: (inCountry: string, methodsAsked: boolean) => string;
    readonly leftOut: (count: number) => string;
    readonly groups: { readonly all: string; readonly toConfirm: string; readonly partial: string };
    readonly services: (count: number) => string;
    readonly score: (met: number, total: number) => string;
    readonly missing: (method: string) => string;
    readonly feesTitle: (amount: string) => string;
    readonly feesSource: (date: string) => string;
    readonly unpublished: (names: string) => string;
    readonly notPublic: string;
    readonly vatIncluded: string;
    readonly vatExcluded: string;
    readonly vatUnknown: string;
    readonly check: string;
    readonly silent: (name: string, conditions: string) => string;
    readonly openSheet: (name: string) => string;
  };
}
