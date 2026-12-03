import { FAMILY_ORDER } from '../lib/catalogue-constants';
import { MAX_LENGTH, MAX_LINKS, STEPS, TOPICS } from './constants';
import type { Answers, ContributionKind, ErrorCode, FieldError, StepNumber } from './types';
import { webAddress } from './web-address';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** What is wrong with the answers of one step, in page order. `today` is a day such as `2026-12-03`. */
export function stepErrors(kind: ContributionKind, step: StepNumber, answers: Answers, today: string): FieldError[] {
  const errors = step === 3 ? youErrors(answers) : step === 4 ? consentErrors(answers) : kind === 'report' ? reportErrors(step, answers, today) : suggestErrors(step, answers);

  return errors.map(({ field, code }) => ({ field, code: tooLong(answers, field) ? 'too_long' : code })).concat(lengthErrors(answers, errors, STEP_FIELDS[kind][step]));
}

/** The first step that still has something to fix, or `null` when the form can be sent. */
export function firstOpenStep(kind: ContributionKind, answers: Answers, today: string): StepNumber | null {
  return STEPS.find((step) => stepErrors(kind, step, answers, today).length > 0) ?? null;
}

/** Official links of a suggestion, one per line. */
export function linkLines(answers: Answers): string[] {
  return first(answers, 'links')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

/** The single answer to a field, trimmed, or an empty text. */
export function first(answers: Answers, field: string): string {
  return answers[field]?.[0]?.trim() ?? '';
}

/** Free fields of each step, whose length is checked. */
const STEP_FIELDS: Readonly<Record<ContributionKind, Readonly<Record<StepNumber, readonly string[]>>>> = {
  report: { 1: ['value'], 2: ['source'], 3: ['email', 'credit_name'], 4: [] },
  suggest: { 1: ['name', 'website'], 2: ['links'], 3: ['email', 'credit_name'], 4: [] },
};

function reportErrors(step: StepNumber, answers: Answers, today: string): FieldError[] {
  if (step === 1) {
    return [
      ...unless(first(answers, 'service') !== '', 'service'),
      ...unless(TOPICS.some((topic) => topic === first(answers, 'topic')), 'topic'),
      ...unless(first(answers, 'value') !== '', 'value'),
    ];
  }

  const day = first(answers, 'seen_on');

  return [...sourceErrors(first(answers, 'source')), ...unless(day === '' || (isDay(day) && day <= today), 'seen_on')];
}

/** A mistyped link is not a missing one. */
function sourceErrors(source: string): FieldError[] {
  if (webAddress(source) !== null) return [];

  return [{ field: 'source', code: source === '' ? 'source' : 'website' }];
}

function suggestErrors(step: StepNumber, answers: Answers): FieldError[] {
  if (step === 1) {
    const family = first(answers, 'family');

    return [
      ...unless(first(answers, 'name') !== '', 'name'),
      ...unless(webAddress(first(answers, 'website')) !== null, 'website'),
      ...unless(family === 'unknown' || FAMILY_ORDER.some((known) => known === family), 'family'),
    ];
  }

  const lines = linkLines(answers);

  return unless(lines.length > 0 && lines.length <= MAX_LINKS && lines.every((line) => webAddress(line) !== null), 'links');
}

function youErrors(answers: Answers): FieldError[] {
  const email = first(answers, 'email');
  const credited = first(answers, 'credit') === 'yes';

  return [
    ...unless(['yes', 'no'].includes(first(answers, 'linked')), 'linked'),
    ...unless(email === '' || EMAIL.test(email), 'email'),
    ...unless(!credited || first(answers, 'credit_name') !== '', 'credit_name'),
  ];
}

function consentErrors(answers: Answers): FieldError[] {
  return unless(first(answers, 'licence') === 'yes', 'licence');
}

function lengthErrors(answers: Answers, known: readonly FieldError[], fields: readonly string[]): FieldError[] {
  return fields.filter((field) => tooLong(answers, field) && !known.some((error) => error.field === field)).map((field) => ({ field, code: 'too_long' }));
}

function tooLong(answers: Answers, field: string): boolean {
  return first(answers, field).length > (MAX_LENGTH[field] ?? Infinity);
}

/** A real day of the calendar: `2026-02-31` is not one. */
function isDay(text: string): boolean {
  return DAY.test(text) && new Date(`${text}T00:00:00Z`).toJSON()?.startsWith(text) === true;
}

/** A field and its error share their name. */
function unless(valid: boolean, field: ErrorCode): FieldError[] {
  return valid ? [] : [{ field, code: field }];
}
