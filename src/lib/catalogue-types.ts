import type { FAMILIES } from '../schema/constants';
import type { HeroMethod } from './hero-types';
import type { MethodKind, OfferWish, Profile } from './offer-types';

export type Family = (typeof FAMILIES)[number];

/** How the visitor orders the catalogue. */
export type CatalogueSort = 'name' | 'countries';

/** How the cards are laid out: wide cards in two columns, or tall cards in a grid. */
export type CatalogueLayout = 'list' | 'grid';

/** One verified provider as the catalogue lists it, prepared at build time. */
export interface CatalogueEntry {
  slug: string;
  name: string;
  href: string;
  initial: string;
  /** Square logo shown instead of the letter badge, when one is published. */
  mark?: string;
  /** Whether that logo is a disc, drawn with a wider margin inside the tile. */
  round: boolean;
  /** Colour of the letter badge, stable for a given name. */
  tone: number;
  families: Family[];
  /** Regulators that list the provider, each backed by a sourced licence. */
  regulators: string[];
  /** Distinct countries in the sourced coverage. */
  countries: number;
  /** Those countries, in the order of the provider's coverage table. */
  flags: string[];
  /** Normalised name a query is matched against. */
  terms: string;
  /** Every `COUNTRY:method` the provider collects with, from its sourced coverage. */
  offers: string[];
  /** Whether a sourced onboarding says individuals without a company are accepted. */
  individuals: boolean;
}

/** The part of an entry the browser needs to filter and order the cards. */
export type CatalogueItem = Pick<CatalogueEntry, 'slug' | 'name' | 'families' | 'countries' | 'terms' | 'offers' | 'individuals'>;

/** What the visitor has chosen in the toolbar. */
export interface CatalogueQuery {
  family: Family | null;
  text: string;
  sort: CatalogueSort;
  /** Country and method pairs from the address: the providers meeting the most of them are kept. */
  wishes: OfferWish[];
  profile: Profile;
}

/** A filter from the address that a removable chip shows: one pair, or the profile. */
export type ChipFilter = { wish: OfferWish } | 'profile';

export interface CatalogueChip {
  filter: ChipFilter;
  label: string;
  /** Read by screen readers: the pair chip names its country too, `Côte d’Ivoire, Wave`. */
  name: string;
  /** Country flag, for a pair chip only. */
  flag?: string;
}

/** What the "add a country" control lists, written at build time in the page language. */
export interface CatalogueOffers {
  countries: Array<{ code: string; name: string }>;
  methods: HeroMethod[];
  kinds: Record<MethodKind, string>;
}

/** Names the browser needs to label the chips, written at build time in the page language. */
export interface CatalogueLabels {
  /** Brand id to display name, from the brands reference. */
  brands: Record<string, string>;
  methods: Record<MethodKind, string>;
  individual: string;
}
