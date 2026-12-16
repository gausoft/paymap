/** A thing the watch looks for in a page: a country or a payment method, under every name it goes by. */
export interface VocabularyTerm {
  /** What is recorded when a name is found, such as `country: Togo`. */
  label: string;
  names: string[];
  /** Matches in any case. Only for whole expressions such as "bank transfer": a single word keeps its case. */
  anyCase?: boolean;
}

/** What the watch recognises, taken from the repository's own reference data. */
export interface Vocabulary {
  /** ISO 4217 codes of the currencies in `data/reference`, plus the ones the watch always knows. */
  currencies: string[];
  countries: VocabularyTerm[];
  methods: VocabularyTerm[];
}

/** Facts that appeared or disappeared since the previous reading. */
export interface FactsDiff {
  added: string[];
  removed: string[];
}

/** What a page states that a reader would act on: rates, amounts, the countries and methods it names. */
export type FactExtractor = (text: string) => string[];

/** One name to look for, with the label recorded when it is found. */
export interface NameMatcher {
  label: string;
  pattern: RegExp;
}
