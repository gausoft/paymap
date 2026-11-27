import type { CAPABILITY_KINDS, CARD_ORIGINS, FEE_DIRECTIONS, FEE_PAYERS, LICENCE_TYPES, METHOD_KINDS, SANDBOX_ACCESS, SOURCE_KINDS, WEBHOOK_SIGNATURES } from '../schema/constants';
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
  readonly checkedOn: (date: string) => string;
  readonly reportOutdated: string;
  readonly shareExperience: string;
  readonly noSourcedValue: string;
  /** Link of an empty section to the correction form. */
  readonly suggestSource: string;
  readonly yes: string;
  readonly no: string;
  readonly none: string;
  readonly days: (min: number, max: number) => string;
  readonly facts: FactStrings;
  readonly coverage: CoverageStrings;
  readonly sourcesLabel: string;
  /** Read by screen readers after a link that opens another tab. */
  readonly newTab: string;
  readonly fees: FeeStrings;
  readonly licences: LicenceStrings;
  readonly methods: Names<typeof METHOD_KINDS>;
  readonly directions: Names<typeof FEE_DIRECTIONS>;
  readonly sourceKinds: Names<typeof SOURCE_KINDS>;
  readonly sandbox: Names<typeof SANDBOX_ACCESS>;
  readonly signatures: Names<typeof WEBHOOK_SIGNATURES>;
  readonly licenceTypes: Names<typeof LICENCE_TYPES>;
}

export interface SectionStrings {
  readonly coverage: string;
  readonly fees: string;
  readonly integration: string;
  readonly onboarding: string;
  readonly licences: string;
}

/** Labels of the lines of the integration and onboarding sections. */
export interface FactStrings {
  readonly publicDocs: string;
  readonly testMode: string;
  readonly webhookSecurity: string;
  readonly sdks: string;
  readonly publicPricing: string;
  readonly statusPage: string;
  readonly individuals: string;
  readonly documents: string;
  readonly timeToOpen: string;
  readonly securityDeposit: string;
}

export interface CoverageStrings {
  readonly country: string;
  readonly collect: string;
  readonly send: string;
  readonly methods: string;
  readonly currency: string;
  readonly unknown: string;
  /** Shown once above the table when every country uses the same currency. */
  readonly singleCurrency: (code: string, name: string) => string;
  readonly alsoAllows: string;
  /** `days` is the time limit, when the source gives one. */
  readonly capabilities: Readonly<Record<(typeof CAPABILITY_KINDS)[number], (days: number | undefined) => string>>;
}

export interface FeeStrings {
  readonly count: (count: number) => string;
  readonly country: string;
  readonly method: string;
  readonly fee: string;
  readonly plan: (plan: string) => string;
  readonly free: string;
  readonly min: string;
  readonly max: string;
  readonly vatIncluded: string;
  readonly vatExcluded: string;
  readonly range: (from: string, to: string) => string;
  readonly upTo: (to: string) => string;
  readonly from: (from: string) => string;
  readonly cardOrigins: Names<typeof CARD_ORIGINS>;
  readonly payers: Names<typeof FEE_PAYERS>;
}

export interface LicenceStrings {
  readonly holder: (holder: string) => string;
  /** `country` is absent when the register is not national. */
  readonly notFound: (register: string, country: string | undefined, date: string) => string;
}
