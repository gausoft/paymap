/** Texts of a country page. */
export interface CountryPageStrings {
  readonly allCountries: string;
  /** The country after its preposition: "en Côte d'Ivoire", "in Kenya". */
  readonly inCountry: (code: string, name: string) => string;
  readonly heading: (inCountry: string) => string;
  readonly title: (inCountry: string) => string;
  readonly description: (count: string, inCountry: string, topics: string) => string;
  /** What the page covers, named in its description only when it does. */
  readonly feesTopic: string;
  readonly individualsTopic: string;
  readonly intro: (count: number, methods: string) => string;
  readonly count: (count: number) => string;
  readonly filter: (count: number) => string;
  readonly pickHeading: string;
  readonly pickLabel: string;
  readonly card: string;
  /** A method inside a list in a sentence. */
  readonly inline: (key: string, name: string) => string;
  readonly fees: (amount: string) => string;
  readonly individuals: string;
  readonly individualsShort: string;
  readonly yes: string;
  readonly no: string;
  readonly noRate: string;
  readonly unknown: string;
  readonly vat: { readonly included: string; readonly excluded: string; readonly unknown: string };
  readonly help: {
    readonly title: string;
    readonly text: string;
    readonly read: (date: string) => string;
    readonly readBetween: (from: string, to: string) => string;
  };
  readonly questions: {
    readonly heading: string;
    /** The method inside a sentence: "la carte bancaire", "Wave". */
    readonly methodPhrase: (kind: string, name: string) => string;
    readonly howTo: (method: string, inCountry: string) => string;
    readonly howToAnswer: (count: string, names: string) => string;
    readonly individuals: string;
    readonly individualsAnswer: (names: string) => string;
    readonly licensed: (inCountry: string) => string;
    readonly licensedAnswer: (names: string) => string;
  };
  readonly download: string;
  readonly contribute: string;
  /** Currency as written after an amount, when it differs from its code. */
  readonly currency: (code: string) => string;
  readonly numbers: string;
}
