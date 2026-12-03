/** A schema.org description of a page, published as JSON-LD for search engines. */
export interface StructuredData {
  readonly '@context': 'https://schema.org';
  readonly '@type': string;
  readonly [property: string]: unknown;
}

/** One step of a breadcrumb trail, with its absolute address. */
export interface TrailStep {
  name: string;
  url: string;
}

/** One entry of a listed collection, with its absolute address. */
export interface ListEntry {
  name: string;
  url: string;
}

/** One defined term, with its absolute address. */
export interface TermEntry {
  name: string;
  /** Other names of the term. */
  aliases: readonly string[];
  description: string;
  url: string;
}

/** What a provider sheet states about the provider. Optional fields are left out of the output when absent. */
export interface ProviderEntity {
  name: string;
  /** Address of the provider's own website. */
  website: string;
  description?: string | undefined;
  /** Absolute address of the logo shown on the sheet. */
  logo?: string | undefined;
}
