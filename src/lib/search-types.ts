import type { Locale } from '../i18n/locales';
import type { Provider } from '../schema/provider';

/** One searchable provider, prepared at build time for a locale. */
export interface SearchEntry {
  name: string;
  /** Letter shown in the badge until the provider has a logo. */
  initial: string;
  /** Square logo as a site path, or `null` when none is published. */
  mark: string | null;
  /** Colour of the letter badge, the same as on the catalogue card. */
  tone: number;
  href: string;
  /** Short context shown next to the name, such as the number of countries. */
  meta: string;
  /** Normalised words a query is matched against: name, countries, payment brands. */
  terms: string;
}

export interface SearchIndexInput {
  providers: readonly Provider[];
  locale: Locale;
  brands: ReadonlyMap<string, string>;
  /** Square logo of a provider by slug, as on the catalogue cards. */
  marks: ReadonlyMap<string, string>;
  meta: (provider: Provider) => string;
}
