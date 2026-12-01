import type { MethodKind } from '../lib/offer-types';
import type { TransparencyPoint } from '../lib/transparency-types';

/** Every string of the home page. One dictionary per locale implements it. */
export interface HomeStrings {
  readonly title: string;
  readonly description: string;
  readonly hero: {
    readonly lead: string;
    readonly accent: string;
    readonly sub: string;
    readonly picker: HeroPickerStrings;
  };
  readonly doors: {
    readonly integrate: HomeDoor;
    readonly noCode: HomeDoor;
  };
  readonly providers: {
    readonly title: string;
    readonly all: string;
  };
  readonly countries: {
    readonly title: string;
    readonly count: (providers: number) => string;
    /** Last cell of the home preview, leading to the page with every country. */
    readonly all: (countries: number) => string;
    readonly page: {
      readonly title: string;
      readonly description: string;
      readonly eyebrow: string;
      readonly heading: string;
      readonly intro: string;
    };
  };
  readonly method: {
    readonly title: string;
    readonly steps: readonly HomeStep[];
    readonly more: string;
  };
  readonly contribute: {
    readonly title: string;
    readonly text: string;
    readonly suggest: string;
    readonly review: string;
  };
}

export interface HomeDoor {
  readonly eyebrow: string;
  readonly title: string;
  readonly text: string;
  readonly link: string;
}

export interface HomeStep {
  readonly title: string;
  readonly text: string;
}

/**
 * Strings of the home picker. Plain data, no functions: the browser receives them as JSON
 * and fills `{n}` and `{amount}` itself.
 */
export interface HeroPickerStrings {
  readonly collect: string;
  readonly in: string;
  readonly changeMethod: string;
  readonly changeCountry: string;
  readonly payment: string;
  readonly iAm: string;
  readonly profiles: { readonly individual: string; readonly company: string };
  readonly edit: string;
  readonly amount: string;
  readonly profile: string;
  readonly done: string;
  /** `{n}` is the number of providers. */
  readonly see: { readonly one: string; readonly other: string };
  /** No provider takes every method: `{n}` providers take `{k}` of the `{t}` chosen. */
  readonly partial: { readonly one: string; readonly other: string };
  readonly none: string;
  /** Above the method list: `{n}` methods can be ticked at most. */
  readonly upTo: string;
  readonly licensed: string;
  /** A licence granted in another country than the one chosen: `{regulator}` and `{country}`. */
  readonly licensedIn: string;
  readonly short: string;
  /** Tooltip of the score: what the six points measure. */
  readonly indexHint: string;
  /** Visible chip labels, short; `points` names them in full for tooltips and screen readers. */
  readonly pointsShort: TransparencyLabels;
  readonly points: TransparencyLabels;
  readonly levels: { readonly yes: string; readonly partial: string; readonly no: string };
  /** `{amount}` is the payment, currency included. */
  readonly feesOn: string;
  readonly noFees: string;
  /** Beside each fee. */
  readonly vat: { readonly included: string; readonly excluded: string; readonly unknown: string };
  /** `{date}` is the day the pricing shown was read. */
  readonly pricedOn: string;
  /** `{from}` and `{to}`: the oldest and newest days among the rows. */
  readonly pricedBetween: string;
  readonly kinds: Readonly<Record<MethodKind, string>>;
  /** Number format of the page: `fr-FR` writes 10 000 and 5,5. */
  readonly numbers: string;
}

/** One label per transparency point. */
export type TransparencyLabels = Readonly<Record<TransparencyPoint, string>>;
