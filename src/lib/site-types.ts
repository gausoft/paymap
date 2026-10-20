import type { Provider } from '../schema/provider';

/** Names to display for the identifiers used in data files. */
export interface Lookups {
  countries: Map<string, string>;
  brands: Map<string, string>;
  regulators: Map<string, string>;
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
export interface Fact {
  label: string;
  value: string | null;
  source?: string;
  note?: string;
}

/** Fees of one direction (collection, payout...), with the source shown once when every row shares it. */
export interface FeeGroup {
  direction: Provider['fees'][number]['direction'];
  fees: Array<Provider['fees'][number]>;
  sharedSource: string | null;
}
