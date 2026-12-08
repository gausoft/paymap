import type { Family } from '../lib/catalogue-types';
import type { MethodKind } from '../lib/offer-types';

/** Every string of the catalogue page. One dictionary per locale implements it. */
export interface CatalogueStrings {
  readonly title: string;
  readonly description: string;
  readonly breadcrumbLabel: string;
  readonly home: string;
  /** Pill before the trail on phones, leading to the previous page. */
  readonly back: string;
  readonly eyebrow: string;
  readonly heading: string;
  readonly intro: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly familiesLabel: string;
  readonly all: string;
  readonly families: Readonly<Record<Family, FamilyName>>;
  readonly sortLabel: string;
  readonly sort: SortStrings;
  /** The switch between the list of wide cards and the grid of tall ones. */
  readonly view: ViewStrings;
  /** Label of the row of removable chips: country and method pairs, profile. */
  readonly chipsLabel: string;
  /** Accessible name of a chip; `{label}` is replaced in the browser. */
  readonly removeFilter: string;
  /** Chip for the `individual` profile. */
  readonly individual: string;
  /** Chip for a whole kind of method; a brand shows its own name. */
  readonly methods: Readonly<Record<MethodKind, string>>;
  readonly more: string;
  /** Read out by screen readers after each change; `{count}` is replaced in the browser, by the plural rule of the locale. */
  readonly counter: { readonly one: string; readonly other: string; readonly of: string };
  readonly found: { readonly one: string; readonly other: string };
  readonly countries: (count: number) => string;
  readonly licensed: (regulator: string) => string;
  /** `{query}` is replaced in the browser by what the visitor typed. */
  readonly noResult: string;
  readonly noResultHint: string;
  /** When the country, method or profile leaves no provider and nothing is typed. */
  readonly noFilterResult: string;
  /** No provider meets every pair: those shown meet `{k}` of the `{t}`. */
  readonly partial: string;
  readonly add: AddStrings;
  readonly reset: string;
  readonly suggest: string;
  readonly empty: {
    readonly title: string;
    readonly text: (drafts: number) => string;
  };
}

export interface FamilyName {
  /** On a card: `Aggregator`. */
  readonly one: string;
  /** On a filter: `Aggregators`. */
  readonly plural: string;
}

/** The control that adds a country, with some of its methods or all of them. */
export interface AddStrings {
  readonly open: string;
  readonly country: string;
  readonly methods: string;
  /** The method pill when no method is ticked. */
  readonly any: string;
  /** Above the method list: `{n}` methods can be ticked at most. */
  readonly upTo: string;
  readonly submit: string;
  readonly cancel: string;
  /** Tag on the button: `{n}` countries can be added at most. */
  readonly limit: string;
  /** The same limit read out in full. */
  readonly limitLabel: string;
}

export interface ViewStrings {
  readonly label: string;
  readonly list: string;
  readonly grid: string;
}

export interface SortStrings {
  readonly name: string;
  readonly countries: string;
}
