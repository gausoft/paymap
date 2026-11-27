import type { Provider } from '../schema/provider';
import type { Country } from '../schema/reference';
import type { MethodKind } from './offer-types';

/** Names to display for the identifiers used in data files. */
export interface Lookups {
  /** Country code to its currency code. */
  currencies: Map<string, string>;
  brands: Map<string, string>;
  regulators: Map<string, string>;
  /** Colours of a regulator's licence seal, when its logo's are recorded. */
  seals: Map<string, SealColors>;
  /** Country code to its monetary union, for the countries that belong to one. */
  unions: Map<string, NonNullable<Country['monetary_union']>>;
  /** Square logo of a provider, as a site path, when one is published. */
  marks: Map<string, string>;
  /** Logo of a payment brand for its round badge, when one is published. */
  brandBadges: Map<string, BadgeLogo>;
  /** Logo of a payment method without brand (Apple Pay) for its round badge, when one is published. */
  methodBadges: Map<MethodKind, BadgeLogo>;
}

/** Fill of a licence seal and colour of its acronym, taken from the regulator's logo. */
export interface SealColors {
  fill: string;
  ink: string;
}

/** A logo for a round badge, as a site path. `wide` marks a logo with its name, shown inset rather than filling the circle. */
export interface BadgeLogo {
  src: string;
  wide: boolean;
}

/** What the public site shows: verified providers only, drafts as a count. */
export interface SiteData {
  published: Provider[];
  draftCount: number;
  countriesCovered: number;
  countriesInScope: number;
  /** Country codes the directory covers, for the map of flags. */
  scope: string[];
  lookups: Lookups;
}

/** A source as shown next to a value. */
export interface SourceLink {
  url: string;
  label: string;
  observedAt: string;
}

/** One line of a provider page: a value with its source, or `null` when no source publishes it. */
export type Pill = 'good' | 'plain' | 'bad';

export interface Fact {
  label: string;
  value: string | null;
  /** The value as a pill: green with a check for good news, red for bad news, plain otherwise. */
  pill?: Pill;
  /** Address the value opens, shown as a link like the sources. */
  href?: string;
  source?: string;
  note?: string;
}

/** Fees of one direction (collection, payout...), one tab per plan. */
export interface FeeGroup {
  direction: Provider['fees'][number]['direction'];
  /** Number of countries the direction has fees for, shown on its badge. */
  countries: number;
  tabs: FeeTab[];
}

/** One plan of a direction: a grid of countries by method, with what all its fees share said once. */
export interface FeeTab {
  /** Tab label: the plan, or the label for fees outside any plan. */
  label: string;
  columns: FeeColumn[];
  rows: FeeGridRow[];
  /** Plan, payer and VAT when every fee of the tab has the same one, on one line. */
  common: string;
  /** The note every fee of the tab shares, or `null`. */
  note: string | null;
  /** Notes that differ between fees, numbered from 1 in the order they first appear. */
  footnotes: string[];
}

/** A method column, with the payer or VAT all its fees share when the tab does not. */
export interface FeeColumn {
  label: string;
  /** The method of the column, for its chip. */
  method: Provider['fees'][number]['method'];
  /** Where its cards come from (`International cards`), or `''`. */
  origin: string;
  /** The provider's own brand alone: the fee needs no chip on its own sheet. */
  own: boolean;
  detail: string;
  /** Footnote every fee of the column shares, marked once on its title. */
  marks: number[];
}

/** One country of the grid, in the order of the coverage table. */
export interface FeeGridRow {
  country: string;
  /** Footnotes that apply to every fee of the row, marked once on the country. */
  marks: number[];
  /** One list per column: empty when the source gives no fee for it, several for tiers. */
  cells: FeeLine[][];
}

export interface FeeLine {
  text: string;
  /** Band, and payer or VAT when they vary within the tab. */
  detail: string;
  marks: number[];
}

/** One country of a fee tab, read as a card: one line per price, its methods side by side. */
export interface FeeCard {
  country: string;
  /** Footnotes that apply to every fee of the country, marked once on its name. */
  marks: number[];
  lines: FeeCardLine[];
}

/** Methods of a country that cost exactly the same, in the order of the columns. */
export interface FeeCardLine {
  columns: FeeColumn[];
  /** The fee itself: several entries for tiers. */
  prices: FeeLine[];
}

/** One country of the coverage table, merged from every entry the data has for it. */
export interface CoverageRow {
  country: string;
  /** `undefined` when no source says either way. */
  collection: boolean | undefined;
  payout: boolean | undefined;
  /** Methods to show: the provider's own brand is left out, the sheet already names it. */
  methods: Array<Provider['coverage'][number]['methods'][number]>;
  currencies: string[];
}

/** Where a method sits in a country row: cards first, then mobile money, then the rest. */
export type MethodFamily = 'cards' | 'mobile' | 'other';

/** The methods of one family in a country row, in data order. */
export interface MethodGroup {
  family: MethodFamily;
  methods: CoverageRow['methods'];
}

/** The coverage section of a sheet. */
export interface CoverageView {
  rows: CoverageRow[];
  /** The one currency of every country, shown once above the table, or `null`. */
  singleCurrency: string | null;
  showMethods: boolean;
  /** Distinct notes of the coverage entries, each shown once. */
  notes: string[];
}

/** The sources of one section observed on the same day. */
export interface SourceGroup {
  observedAt: string;
  links: RecapLink[];
}

/** A source in a section recap: its address shortened, its kind for the tooltip. */
export interface RecapLink {
  url: string;
  label: string;
  kind: Provider['sources'][string]['kind'];
}

/** Source keys of each section of a sheet. */
export type SectionSources = Record<'coverage' | 'fees' | 'onboarding' | 'integration' | 'licences', string[]>;
