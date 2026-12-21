import type { ContributionKind, StepNumber } from './types';

/** Subjects of a report, in page order. */
export const TOPICS = ['fees', 'coverage', 'licences', 'onboarding', 'integration', 'closed', 'other'] as const;

/** Payment methods a visitor can tick, in page order. */
export const METHODS = ['mobile_money', 'card', 'bank_transfer', 'ussd', 'qr', 'other'] as const;

/** Who is writing an experience, in page order. */
export const PROFILES = ['seller', 'developer', 'agency', 'multinational'] as const;

/** How long the service has been used, in page order. */
export const PERIODS = ['under_3_months', 'from_3_to_12_months', 'from_1_to_3_years', 'over_3_years'] as const;

/** What an experience is rated on, in page order. */
export const RATING_FIELDS = ['onboarding', 'docs', 'sandbox', 'support', 'payouts'] as const;

/** A note from 1 to 5, or no opinion because the aspect did not concern the visitor. */
export const RATING_VALUES = ['1', '2', '3', '4', '5', 'na'] as const;

export const STEPS: readonly StepNumber[] = [1, 2, 3, 4];

/** Address the forms post to: the private service, on the same domain as the site. */
export const CONTRIBUTIONS_URL = '/api/contributions';

/** Where the browser keeps an unfinished form. */
export const DRAFT_KEYS: Readonly<Record<ContributionKind, string>> = {
  report: 'contribute-report',
  suggest: 'contribute-suggest',
  experience: 'contribute-experience',
};

/** Longest answer accepted in each free field. */
export const MAX_LENGTH: Readonly<Record<string, number>> = {
  value: 500,
  source: 500,
  name: 80,
  website: 300,
  links: 2000,
  email: 254,
  credit_name: 60,
  story: 2000,
  proof: 500,
};

/** Official links accepted in one suggestion. */
export const MAX_LINKS = 10;
