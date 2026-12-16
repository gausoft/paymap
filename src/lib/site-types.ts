import type { GlossaryGroup } from '../schema/glossary';
import type { Provider } from '../schema/provider';
import type { Brand, Country, Place, Regulator } from '../schema/reference';
import type { MethodKind } from './offer-types';

/** A register a provider was not found in, with the countries looked up there. */
export interface RegisterSearch {
  readonly regulator: string;
  readonly checkedAt: string;
  /** Key of the source: the page of the register this search read. */
  readonly source: string;
  readonly countries: string[];
}

/** The title a register carries and the day its list was published. */
export interface RegisterTitle {
  name: string;
  asOf: string;
}

/** Names to display for the identifiers used in data files. */
export interface Lookups {
  /** Country code to its currency code. */
  currencies: Map<string, string>;
  brands: Map<string, string>;
  regulators: Map<string, string>;
  /** Regulator id to the countries it covers. */
  regulatorCountries: Map<string, string[]>;
  /** Register snapshots by the address of the page they copy: a register is named by its title, never by its file. */
  registers: Map<string, RegisterTitle>;
  /** Country code to its monetary union, for the countries that belong to one. */
  unions: Map<string, NonNullable<Country['monetary_union']>>;
  /** Square logo of a provider, as a site path, when one is published. */
  marks: Map<string, string>;
  /** Providers whose square logo is a disc, drawn with a wider margin. */
  roundMarks: Set<string>;
  /** Logo of a payment brand for its round badge, when one is published. */
  brandBadges: Map<string, BadgeLogo>;
  /** Logo of a payment method without brand (Apple Pay) for its round badge, when one is published. */
  methodBadges: Map<MethodKind, BadgeLogo>;
}

/** A logo for a round badge, as a site path. `wide` marks a logo with its name, shown inset rather than filling the circle. */
export interface BadgeLogo {
  src: string;
  wide: boolean;
}

/** Reference lists the search reads names from. */
export interface SearchReference {
  countries: readonly Country[];
  places: readonly Place[];
  brands: readonly Brand[];
  regulators: readonly Regulator[];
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
  /** Sections of the glossary, in page order. */
  glossary: readonly GlossaryGroup[];
  reference: SearchReference;
}

/** A source as shown next to a value. */
export interface SourceLink {
  url: string;
  label: string;
  observedAt: string;
}

/** One line of a provider page: a value with its source, or `null` when no source publishes it. */
export type Pill = 'good' | 'plain' | 'bad' | 'fast';

/** The points of the operations section, in the order of the sheet. */
export type OperationId = 'balance' | 'limits' | 'recurring' | 'plugins' | 'payout' | 'prohibited';

/** One point of the operations section. `items` is a list long enough to take a whole row. */
export interface OperationFact extends Fact {
  id: OperationId;
  items?: string[];
}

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

/** Where a method sits in a country row: cards first, then mobile money, wallets, and the rest. */
export type MethodFamily = 'cards' | 'mobile' | 'wallets' | 'other';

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
  /** For each note, in the same order, the countries of the entries that carry it and how many entries do. */
  scopes: NoteScope[];
}

/** The countries a note repeated on several entries is said once for. */
export interface NoteScope {
  countries: string[];
  entries: number;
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
export type SectionSources = Record<'coverage' | 'fees' | 'settlements' | 'onboarding' | 'operations' | 'integration' | 'licences', string[]>;

/** A piece of a data note: plain text, or a link written as a short label. */
export type NotePart = { kind: 'text'; text: string } | { kind: 'link'; url: string; label: string };

/** One register a provider was looked up in, ready to show: what was searched, when, and where. */
export interface RegisterRow {
  regulator: string;
  /** The register as its page titles it, with the day its list was published. */
  title: string;
  /** The monetary union the regulator covers, or the countries searched when the search named some. */
  zone: { kind: 'union'; name: string } | { kind: 'countries'; codes: string[] } | null;
  checkedAt: string;
  url: string;
}
