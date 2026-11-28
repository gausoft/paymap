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
