import type { CatalogueLayout, CatalogueSort, Family } from './catalogue-types';

/** Order of the family filters, most common kind of provider first. */
export const FAMILY_ORDER: readonly Family[] = ['aggregator', 'operator_api', 'wallet', 'orchestrator', 'merchant_of_record', 'acquirer', 'switch'];

export const SORTS: readonly CatalogueSort[] = ['name', 'countries'];

export const LAYOUTS: readonly CatalogueLayout[] = ['list', 'grid'];

/** The layout of a first visit, and of a page without its script. */
export const DEFAULT_LAYOUT: CatalogueLayout = 'grid';

/** Where the browser keeps the visitor's layout between visits. */
export const LAYOUT_KEY = 'catalogue-layout';

/** Number of letter badge colours defined by the stylesheet. */
export const TONES = 6;

/** Cards shown at first, and added by each press on "Show more". */
export const PAGE = 12;
