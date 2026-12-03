import type { GlossaryResult, ProviderCard, SectionResult } from './payload-types';

export interface ProviderRow extends ProviderCard {
  readonly name: string;
  readonly reasons: readonly string[];
  /** Label of the section the row opens, or `null` for the top of the sheet. */
  readonly section: string | null;
}

export interface SectionRow extends SectionResult {
  readonly href: string;
}

export interface EmptyView {
  readonly title: string;
  readonly hint: string;
  /** Whether a provider may be missing from the directory. */
  readonly suggest: boolean;
}

/** A sentence above the results, and the part of it to bring out. */
export interface SearchNote {
  readonly text: string;
  readonly strong: string;
}

/** What the window shows for a query. */
export interface SearchView {
  readonly notes: readonly SearchNote[];
  readonly providers: readonly ProviderRow[];
  readonly total: number;
  /** Sections of the one provider named. */
  readonly sections: readonly SectionRow[];
  readonly terms: readonly GlossaryResult[];
  /** Set when there is nothing else to show. */
  readonly empty: EmptyView | null;
}

/** The sentences the window needs; `{...}` parts are filled in. */
export interface ViewStrings {
  readonly corrected: string;
  readonly ignored: string;
  readonly or: string;
  readonly noResult: string;
  readonly noResultHint: string;
  readonly notStated: string;
  readonly notStatedHint: string;
  readonly negation: string;
  readonly negationHint: string;
  readonly sectionAlone: string;
  readonly sectionAloneHint: string;
}
