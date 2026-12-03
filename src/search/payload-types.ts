import type { GlossaryEntry } from '../lib/glossary-types';
import type { SearchIndex, SheetSection } from './types';

/** A drawing on its coloured disc. `icon` is inner SVG written in this repository. */
export interface SearchIcon {
  readonly icon: string;
  readonly background: string;
  readonly foreground: string;
}

/** How a provider is drawn and where it opens. */
export interface ProviderCard {
  readonly href: string;
  /** Square logo as a site path, or `null` when none is published. */
  readonly mark: string | null;
  /** Letter and colour of the badge used without a logo. */
  readonly initial: string;
  readonly tone: number;
}

export interface GlossaryResult extends SearchIcon {
  readonly name: string;
  readonly definition: string;
  readonly href: string;
}

export interface SectionResult extends SearchIcon {
  readonly id: SheetSection;
  readonly label: string;
}

/** Everything the search window loads, for one locale. */
export interface SearchPayload {
  readonly index: SearchIndex;
  readonly cards: Readonly<Record<string, ProviderCard>>;
  readonly sections: readonly SectionResult[];
  readonly terms: readonly GlossaryEntry[];
  readonly definitions: Readonly<Record<string, GlossaryResult>>;
}
