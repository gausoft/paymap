import type { ContributionKind, StepNumber } from './types';

/** Subjects of a report, in page order. */
export const TOPICS = ['fees', 'coverage', 'licences', 'onboarding', 'integration', 'closed', 'other'] as const;

/** Payment methods a visitor can tick, in page order. */
export const METHODS = ['mobile_money', 'card', 'bank_transfer', 'ussd', 'qr', 'other'] as const;

export const STEPS: readonly StepNumber[] = [1, 2, 3, 4];

/** Address the forms post to: the private service, on the same domain as the site. */
export const CONTRIBUTIONS_URL = '/api/contributions';

/** Where the browser keeps an unfinished form. */
export const DRAFT_KEYS: Readonly<Record<ContributionKind, string>> = {
  report: 'contribute-report',
  suggest: 'contribute-suggest',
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
};

/** Official links accepted in one suggestion. */
export const MAX_LINKS = 10;
