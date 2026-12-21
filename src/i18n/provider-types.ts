import type { CAPABILITY_KINDS, CARD_ORIGINS, DELAY_UNITS, FEE_DIRECTIONS, FEE_PAYERS, FEE_RESTRICTIONS, LICENCE_TYPES, METHOD_KINDS, MONETARY_UNIONS, SANDBOX_ACCESS, SETTLEMENT_DESTINATIONS, SETTLEMENT_TRIGGERS, SIGNUP_ROUTES, SOURCE_KINDS, WEBHOOK_SIGNATURES } from '../schema/constants';
import type { DelayParts } from '../lib/settlement-types';
import type { Locale } from './locales';

type Names<T extends readonly string[]> = Readonly<Record<T[number], string>>;

/** Every string of the provider sheet. One dictionary per locale implements it. */
export interface ProviderStrings {
  /** Language of these strings, for number and date formats. */
  readonly locale: Locale;
  readonly title: (name: string) => string;
  readonly descriptionFallback: (name: string) => string;
  readonly breadcrumbLabel: string;
  readonly providers: string;
  readonly sectionsLabel: string;
  readonly sections: SectionStrings;
  readonly integrationIntro: string;
  readonly basedIn: (country: string) => string;
  /** Unfolds, then folds, what the service is. */
  readonly summaryMore: string;
  readonly summaryLess: string;
  readonly checkedOn: (date: string) => string;
  readonly reportOutdated: string;
  readonly shareExperience: string;
  readonly noSourcedValue: string;
  /** Short answer when no source gives the value, shown with a question mark. */
  readonly unknown: string;
  /** Link of an empty section to the correction form. */
  readonly suggestSource: string;
  readonly gaps: GapStrings;
  readonly yes: string;
  readonly no: string;
  readonly none: string;
  readonly days: (min: number, max: number) => string;
  /** A value that holds in one country only: `Ghana: up to 5,000 GHS`. */
  readonly inCountry: (country: string, value: string) => string;
  readonly facts: FactStrings;
  readonly coverage: CoverageStrings;
  /** The fold that hides a section's sources: `Sources (3)`. */
  readonly sourcesCount: (count: number) => string;
  /** The fold that hides the notes of a section or a card: `Notes (3)`. */
  readonly notesCount: (count: number) => string;
  /** Read by screen readers after a link that opens another tab. */
  readonly newTab: string;
  readonly fees: FeeStrings;
  readonly prices: PriceStrings;
  readonly hint: HintStrings;
  /** Answers of the point saying where collected money lands. */
  readonly balance: { readonly held: (name: string) => string; readonly direct: string };
  readonly settlements: SettlementStrings;
  readonly licences: LicenceStrings;
  readonly methods: Names<typeof METHOD_KINDS>;
  readonly directions: Names<typeof FEE_DIRECTIONS>;
  readonly sourceKinds: Names<typeof SOURCE_KINDS>;
  readonly sandbox: Names<typeof SANDBOX_ACCESS>;
  readonly signupRoutes: Names<typeof SIGNUP_ROUTES>;
  readonly signatures: Names<typeof WEBHOOK_SIGNATURES>;
  readonly licenceTypes: Names<typeof LICENCE_TYPES>;
}

/** What a section says when the sheet has nothing to show in it. */
export interface GapStrings {
  readonly notChecked: string;
  /** What is missing, per section. */
  readonly texts: Readonly<Record<Exclude<keyof SectionStrings, 'operations'>, string>>;
  /** Answer of one point of the operations section. */
  readonly toCheck: string;
  readonly operations: (name: string) => string;
  readonly privateFees: {
    readonly title: string;
    readonly text: (name: string) => string;
    /** Replaces `text` when the provider says where its fees are found. */
    readonly routes: Readonly<Record<'sales' | 'local_operator' | 'dashboard', (name: string) => string>>;
    readonly seenOnPricing: (date: string) => string;
    readonly seen: (date: string) => string;
    readonly openPricing: string;
    readonly openSource: string;
    readonly report: string;
  };
}

export interface SectionStrings {
  readonly coverage: string;
  readonly fees: string;
  readonly settlements: string;
  readonly integration: string;
  readonly onboarding: string;
  readonly operations: string;
  readonly licences: string;
}

/** Labels of the lines of the integration, onboarding and operations sections. */
export interface FactStrings {
  readonly publicDocs: string;
  readonly testMode: string;
  readonly webhookSecurity: string;
  readonly sdks: string;
  readonly publicPricing: string;
  readonly statusPage: string;
  readonly signup: string;
  readonly individuals: string;
  readonly documents: string;
  readonly timeToOpen: string;
  readonly securityDeposit: string;
  readonly merchantBalance: string;
  readonly limits: string;
  readonly recurring: string;
  readonly plugins: string;
  readonly payoutRequirements: string;
  readonly prohibited: string;
}

export interface CoverageStrings {
  /** Above the list of countries of a sheet that only states collection. */
  readonly listed: (count: number, name: string) => string;
  /** A country whose source names no network or card; `kinds` are the ways of paying it states. */
  readonly unnamed: (kinds: string) => string;
  readonly country: string;
  readonly collect: string;
  readonly send: string;
  readonly methods: string;
  readonly unknown: string;
  /** An operator the source does not name, next to operators it names. */
  readonly otherOperator: string;
  /** Shown once above the table when every country uses the same currency. */
  readonly singleCurrency: (code: string, name: string) => string;
  /** `days` is the time limit, when the source gives one. */
  readonly capabilities: Readonly<Record<(typeof CAPABILITY_KINDS)[number], (days: number | undefined) => string>>;
}

/** Fees that depend on who processes the payment. */
export interface PriceStrings {
  readonly intro: string;
  readonly via: (processor: string) => string;
}

/** The definition shown from the family badge of a sheet. */
export interface HintStrings {
  readonly atProvider: (name: string) => string;
  readonly balance: string;
  readonly glossary: string;
  readonly close: string;
}

export interface FeeStrings {
  /** Badge of a direction: how many countries it has fees for. */
  readonly countries: (count: number) => string;
  readonly plan: (plan: string) => string;
  /** Button that unfolds the fees of a country beyond the first ones. */
  readonly more: (count: number) => string;
  readonly less: string;
  /** Regional cards when every country of the direction shares a monetary union. */
  readonly unionCards: (union: string) => string;
  /** International cards, said as cards from outside the monetary union the countries share. */
  readonly outsideUnionCards: (union: string) => string;
  /** The chip of a card without brand, in the singular: `Local card`. */
  readonly cardChips: Names<typeof CARD_ORIGINS>;
  readonly unionCard: (union: string) => string;
  readonly outsideUnionCard: (union: string) => string;
  readonly free: string;
  readonly min: string;
  readonly max: string;
  readonly vatIncluded: string;
  readonly vatExcluded: string;
  readonly range: (from: string, to: string) => string;
  readonly upTo: (to: string) => string;
  readonly from: (from: string) => string;
  readonly startingAt: (rate: string) => string;
  /** Rate of a schedule by amount whose bands cannot be summed up in one figure. */
  readonly byAmount: string;
  /** The fold that shows a schedule by amount, with its number of bands. */
  readonly tiers: (count: number) => string;
  readonly tierAmount: string;
  readonly tierFee: string;
  /** Who a restricted rate is for, next to the method. */
  readonly restrictions: Names<typeof FEE_RESTRICTIONS>;
  /** Explains that one mobile money price is shown for each operator the provider lists in the country. */
  readonly operatorsNamed: string;
  /** Said on a card whose rates were read from a merchant account. */
  readonly fromAccount: string;
  readonly partlyFromAccount: string;
  readonly cardOrigins: Names<typeof CARD_ORIGINS>;
  readonly payers: Names<typeof FEE_PAYERS>;
  /** Beside a rate that is the same for every country and method listed. */
  readonly everywhere: string;
  /** Stands for every country of the direction, in place of a row of flags. */
  readonly allCountries: string;
}

/** The settlement section: how long collected money takes to become the merchant's. */
export interface SettlementStrings {
  readonly intro: string;
  readonly destinations: Names<typeof SETTLEMENT_DESTINATIONS>;
  /** The account after a country name, in lower case: `Côte d’Ivoire · vers votre compte bancaire`. */
  readonly destinationsAfterCountry: Names<typeof SETTLEMENT_DESTINATIONS>;
  readonly triggers: Names<typeof SETTLEMENT_TRIGGERS>;
  /** `0` to `0` reads as instant, `0` to `n` as up to `n`. */
  readonly delay: (min: number, max: number, unit: (typeof DELAY_UNITS)[number]) => DelayParts;
  /** The delay holds only under conditions, which its note gives. */
  readonly conditional: string;
  /** Said once above the delays when two pages of the provider disagree; `places` lists the countries. */
  readonly contradiction: (places: string) => string;
  /** Stands in the list of places for statements that name no country. */
  readonly noCountry: string;
  /** The page a delay was read on, so two statements that disagree can be told apart. */
  readonly per: (page: string) => string;
}

export interface LicenceStrings {
  readonly holder: (holder: string) => string;
  /** The chip of a licence held by a partner, from the name of its type: `Partner bank`. */
  readonly partner: (type: string) => string;
  /** The outcome of a register search that found nothing. Never read as "unlicensed". */
  readonly notFoundResult: string;
  /** `zone` is the monetary union the register covers. */
  readonly zone: (zone: string) => string;
  /** Heads the flags of the countries looked up, when the search named countries. */
  readonly countriesSearched: string;
  readonly checked: (date: string) => string;
  /** A register's title with the day its list was published: `List of payment institutions, as of 31 Aug 2026`. */
  readonly listed: (title: string, date: string) => string;
  readonly source: string;
  /** Monetary unions as the zone of a register. */
  readonly unions: Readonly<Record<(typeof MONETARY_UNIONS)[number], string>>;
  /** Said once under the list. */
  readonly partnerCaveat: string;
}
