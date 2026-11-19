import type { Provider } from '../schema/provider';
import type { MethodKind } from './offer-types';

/** Names to display for the identifiers used in data files. */
export interface Lookups {
  /** Country code to its currency code. */
  currencies: Map<string, string>;
  brands: Map<string, string>;
  regulators: Map<string, string>;
  /** Square logo of a provider, as a site path, when one is published. */
  marks: Map<string, string>;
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
