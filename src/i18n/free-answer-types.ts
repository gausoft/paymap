import type { ConditionId } from '../assistant/types';

/** Answers to questions that are not "which service can collect for me". */
export interface FreeAnswerStrings {
  /** One paragraph per line. */
  readonly smallTalk: Readonly<Record<'greet' | 'thank' | 'bye' | 'help', readonly string[]>>;
  readonly offTopic: string;
  readonly unknown: string;
  readonly unknownService: (name: string) => string;
  readonly whichCountry: string;
  readonly list: (count: number, inCountry: string) => string;
  readonly noList: (inCountry: string) => string;
  readonly countries: (name: string, countries: string) => string;
  readonly methods: (name: string, methods: string) => string;
  readonly works: (name: string, inCountry: string, methods: string) => string;
  readonly notListed: (name: string, inCountry: string) => string;
  readonly takes: (name: string, method: string, inCountry: string, yes: boolean) => string;
  readonly varies: (name: string) => string;
  readonly delays: (name: string) => string;
  readonly condition: (name: string, id: ConditionId, answer: 'yes' | 'no' | 'partial' | 'unknown') => string;
  readonly licence: (name: string, registers: string) => string;
  readonly noLicence: (name: string) => string;
  readonly seeSheet: (name: string) => string;
  readonly price: (amount: string, inCountry: string) => string;
  readonly noRate: string;
  readonly example: string;
}
