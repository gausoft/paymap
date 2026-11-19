import type { CatalogueSort, Family } from './catalogue-types';

/** Order of the family filters, most common kind of provider first. */
export const FAMILY_ORDER: readonly Family[] = ['aggregator', 'operator_api', 'wallet', 'orchestrator', 'merchant_of_record', 'acquirer', 'switch'];

export const SORTS: readonly CatalogueSort[] = ['name', 'countries'];

/** Number of letter badge colours defined by the stylesheet. */
export const TONES = 6;

/** Cards shown at first, and added by each press on "Show more". */
export const PAGE = 12;
