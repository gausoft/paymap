import { RATING_FIELDS } from './constants';

/** One screen of the experience form: a single question, or one small group of answers that belong together. */
export interface ExperienceStep {
  readonly id: string;
  /** Answer fields checked before the visitor moves on. */
  readonly fields: readonly string[];
  /** A press on a card moves on by itself. */
  readonly pressToContinue: boolean;
}

const rating = (field: string): ExperienceStep => ({ id: field, fields: [field], pressToContinue: true });

/** Screens in the order they are shown. The first one is the provider, the last one is the summary. */
export const EXPERIENCE_STEPS: readonly ExperienceStep[] = [
  { id: 'service', fields: ['service'], pressToContinue: false },
  { id: 'profile', fields: ['profile'], pressToContinue: true },
  { id: 'country', fields: ['country'], pressToContinue: false },
  { id: 'period', fields: ['period'], pressToContinue: true },
  ...RATING_FIELDS.map(rating),
  { id: 'story', fields: ['story'], pressToContinue: false },
  { id: 'linked', fields: ['linked'], pressToContinue: true },
  { id: 'proof', fields: ['proof'], pressToContinue: false },
  { id: 'you', fields: ['email', 'credit_name'], pressToContinue: false },
  { id: 'recap', fields: ['licence'], pressToContinue: false },
];

/** Position, from 1, of the screen that asks for a field. */
export function stepOf(field: string): number {
  return EXPERIENCE_STEPS.findIndex((step) => step.fields.includes(field)) + 1;
}
