import type { Locale } from '../i18n/locales';
import type { Provider } from '../schema/provider';

/** Sections of a provider sheet a result can open, by anchor. */
export type SheetSection = 'coverage' | 'fees' | 'settlements' | 'integration' | 'onboarding' | 'operations' | 'licences';

/** A text in each language of the site. */
export type Localised = Readonly<Record<Locale, string>>;

/**
 * Something a provider sheet states, that visitors can search for. Adding one entry to a
 * declaration file is enough: the index, the search and the reasons shown read it from there.
 */
export interface FeatureDeclaration {
  readonly id: string;
  readonly label: Localised;
  /** What visitors type, in any language. Case, accents and plurals in -s do not matter. */
  readonly words: readonly string[];
  /** Where the sheet states it. */
  readonly section: SheetSection;
  /** Whether the sourced record states it. Unknown is not yes. */
  readonly test: (provider: Provider) => boolean;
  /** What to show instead of the label, when records state it in different ways. */
  readonly detail?: (provider: Provider) => Localised;
}

/** A word that asks for a section of a sheet, such as "fees" in "fedapay fees". */
export interface SectionDeclaration {
  readonly id: SheetSection;
  readonly label: Localised;
  readonly words: readonly string[];
}

/** What a word of a query can stand for. */
export type EntityKind = 'provider' | 'country' | 'zone' | 'brand' | 'method' | 'currency' | 'family' | 'ability' | 'feature' | 'section';

/** One searchable thing, prepared at build time for a locale. */
export interface SearchEntity {
  /** `kind:key`, unique in the index. */
  readonly id: string;
  readonly kind: EntityKind;
  readonly label: string;
  /** Normalised phrases that name it. */
  readonly words: readonly string[];
  /** Those of `words` that are another name of it, such as a city or a former brand. */
  readonly aliases?: readonly string[];
  /** For a zone: the countries it stands for. */
  readonly countries?: readonly string[];
  readonly section?: SheetSection;
}

/** What one provider answers to, prepared at build time. */
export interface SearchProvider {
  readonly slug: string;
  readonly name: string;
  /** Ids true for the whole provider: its family and features. */
  readonly facts: readonly string[];
  /** Reasons that read differently from the entity label, by entity id. */
  readonly details: Readonly<Record<string, string>>;
  /** One row per coverage entry, so a method is only found in the country it is stated for. */
  readonly rows: ReadonlyArray<{ readonly country: string; readonly facts: readonly string[] }>;
}

export interface SearchIndex {
  readonly entities: readonly SearchEntity[];
  readonly providers: readonly SearchProvider[];
}

/** A part of the query and what it may stand for: any of these entities answers it. */
export interface QueryPart {
  /** As typed. */
  readonly text: string;
  readonly entities: readonly SearchEntity[];
  /** The words were not spelt like this: the entity was guessed. */
  readonly guessed: boolean;
}

export interface ParsedQuery {
  readonly parts: readonly QueryPart[];
  /** Parts the query asks to leave out ("without SDK"). */
  readonly negated: readonly QueryPart[];
  /** Words nothing in the index answers to. */
  readonly ignored: readonly string[];
}

/** A provider found, and the parts of the query it answers, as labels to show. */
export interface ProviderHit {
  readonly slug: string;
  readonly reasons: readonly string[];
  /** Section of the sheet the query asks for. */
  readonly section: SheetSection | null;
}

export interface SearchResult {
  readonly query: ParsedQuery;
  readonly hits: readonly ProviderHit[];
}
