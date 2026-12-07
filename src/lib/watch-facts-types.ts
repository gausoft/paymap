/** A thing the watch looks for in a page: a country or a payment method, under every name it goes by. */
export interface VocabularyTerm {
  /** What is recorded when a name is found, such as `country: Togo`. */
  label: string;
  names: string[];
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
