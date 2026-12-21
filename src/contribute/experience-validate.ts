import { MAX_LENGTH, PERIODS, PROFILES, RATING_FIELDS, RATING_VALUES } from './constants';
import { EXPERIENCE_STEPS } from './experience-steps';
import type { Answers, FieldError } from './types';
import { consentErrors, first, unless, youErrors } from './validate';
import { webAddress } from './web-address';

/** Shortest story that says something: a few words are not an experience. */
export const MIN_STORY = 20;

const COUNTRY = /^[A-Z]{2}$/;

const SLUG = /^[a-z0-9][a-z0-9-]{0,79}$/;

/** What is wrong with the answers of a whole experience, in page order. */
export function experienceErrors(answers: Answers): FieldError[] {
  return EXPERIENCE_STEPS.flatMap(({ fields }) => stepAnswerErrors(fields, answers));
}

/** What is wrong with the answers of the screens named, in page order. */
export function experienceStepErrors(position: number, answers: Answers): FieldError[] {
  const step = EXPERIENCE_STEPS[position - 1];

  return step === undefined ? [] : stepAnswerErrors(step.fields, answers);
}

/** The first screen, from 1, that still has something to fix, or `null` when the experience can be sent. */
export function firstOpenExperienceStep(answers: Answers): number | null {
  const open = EXPERIENCE_STEPS.findIndex((_, index) => experienceStepErrors(index + 1, answers).length > 0);

  return open === -1 ? null : open + 1;
}

function stepAnswerErrors(fields: readonly string[], answers: Answers): FieldError[] {
  return [...fieldErrors(fields, answers), ...youPart(fields, answers), ...consentPart(fields, answers)];
}

function fieldErrors(fields: readonly string[], answers: Answers): FieldError[] {
  return fields.flatMap((field) => {
    if ((RATING_FIELDS as readonly string[]).includes(field)) return unlessRated(field, answers);

    switch (field) {
      case 'service':
        return unless(SLUG.test(first(answers, 'service')), 'service');
      case 'profile':
        return unless(PROFILES.some((profile) => profile === first(answers, 'profile')), 'profile');
      case 'country':
        return unless(COUNTRY.test(first(answers, 'country')), 'country');
      case 'period':
        return unless(PERIODS.some((period) => period === first(answers, 'period')), 'period');
      case 'story':
        return storyErrors(first(answers, 'story'));
      case 'proof':
        return proofErrors(first(answers, 'proof'));
      default:
        return [];
    }
  });
}

function unlessRated(field: string, answers: Answers): FieldError[] {
  return RATING_VALUES.some((value) => value === first(answers, field)) ? [] : [{ field, code: 'rating' }];
}

function storyErrors(story: string): FieldError[] {
  if (story.length > (MAX_LENGTH['story'] ?? Infinity)) return [{ field: 'story', code: 'too_long' }];

  return unless(story.length >= MIN_STORY, 'story');
}

/** A proof is a link, and it may be left out. */
function proofErrors(proof: string): FieldError[] {
  if (proof.length > (MAX_LENGTH['proof'] ?? Infinity)) return [{ field: 'proof', code: 'too_long' }];

  return proof === '' || webAddress(proof) !== null ? [] : [{ field: 'proof', code: 'website' }];
}

/** The two screens about the visitor reuse the rules of the other forms. */
function youPart(fields: readonly string[], answers: Answers): FieldError[] {
  const own = youErrors(answers).filter(({ field }) => fields.includes(field));

  return own.map((error): FieldError => (tooLongField(answers, error.field) ? { ...error, code: 'too_long' } : error)).concat(lengthOnly(fields, answers, own));
}

function consentPart(fields: readonly string[], answers: Answers): FieldError[] {
  return fields.includes('licence') ? consentErrors(answers) : [];
}

function lengthOnly(fields: readonly string[], answers: Answers, known: readonly FieldError[]): FieldError[] {
  return ['email', 'credit_name']
    .filter((field) => fields.includes(field) && tooLongField(answers, field) && !known.some((error) => error.field === field))
    .map((field): FieldError => ({ field, code: 'too_long' }));
}

function tooLongField(answers: Answers, field: string): boolean {
  return first(answers, field).length > (MAX_LENGTH[field] ?? Infinity);
}
