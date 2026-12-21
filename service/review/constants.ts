export const STATUSES = ['pending', 'checking', 'published', 'refused'] as const;

export const REASONS = ['unconfirmed', 'up_to_date', 'duplicate', 'spam', 'other'] as const;

/** Lines shown per list. */
export const LIST_SIZE = 100;

/** After this long, an issue that was being created is tried again. */
export const CLAIM_LIFE_MS = 120_000;

/** Fields of each form a maintainer may correct. What a person says of themselves is not one, except the name shown. */
export const EDITABLE = {
  report: ['topic', 'shown', 'value', 'source', 'seen_on', 'credit_name'],
  experience: ['story', 'credit_name'],
  suggest: ['name', 'website', 'family', 'countries', 'methods', 'links', 'credit_name'],
} as const;
