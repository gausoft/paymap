import { z } from 'zod';

import { METHODS, STEPS } from '../src/contribute/constants';
import type { Answers, ContributionKind, FieldError, Submission } from '../src/contribute/types';
import { stepErrors } from '../src/contribute/validate';
import { MAX_TOKEN } from './constants';
import type { Contribution } from './types';

const one = (max: number) => z.array(z.string().max(max)).length(1).optional();

const you = { linked: one(3), email: one(254), credit: one(3), credit_name: one(60), licence: one(3) };

const report = z.strictObject({
  service: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/)).length(1),
  topic: one(20),
  shown: one(600),
  shown_rate: one(120),
  value: one(500),
  source: one(500),
  seen_on: one(10),
  ...you,
});

const suggest = z.strictObject({
  name: one(80),
  website: one(300),
  family: one(40),
  countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(60).optional(),
  methods: z.array(z.enum(METHODS)).max(METHODS.length).optional(),
  links: one(2000),
  ...you,
});

const envelope = { id: z.uuid().toLowerCase(), locale: z.enum(['en', 'fr']), challenge: z.string().min(1).max(MAX_TOKEN) };

const submission = z.discriminatedUnion('kind', [
  z.strictObject({ ...envelope, kind: z.literal('report'), answers: report }),
  z.strictObject({ ...envelope, kind: z.literal('suggest'), answers: suggest }),
]);

/** A complete and well-formed submission, or `null`. The rules are those the forms show. */
export function readSubmission(body: unknown, now: Date): Submission | null {
  const parsed = submission.safeParse(body);
  if (!parsed.success) return null;

  const { id, kind, locale, challenge } = parsed.data;
  const answers = given(parsed.data.answers);

  return answerErrors(kind, answers, now).length === 0 ? { id, kind, locale, challenge, answers } : null;
}

/** What is wrong with the answers of a whole form. */
export function answerErrors(kind: ContributionKind, answers: Answers, now: Date): FieldError[] {
  // It may already be tomorrow where the visitor is.
  const latest = new Date(now.getTime() + 14 * 3_600_000).toISOString().slice(0, 10);

  return STEPS.flatMap((step) => stepErrors(kind, step, answers, latest));
}

/** Answers whose fields have the expected shape, or `null`. */
export function readAnswers(kind: ContributionKind, raw: unknown): Answers | null {
  const parsed = (kind === 'report' ? report : suggest).safeParse(raw);

  return parsed.success ? given(parsed.data) : null;
}

/** Takes the e-mail out of the answers, and the name of someone who did not ask to be named. */
export function toContribution(submission: Submission): Contribution {
  const { email, credit_name: creditName, ...rest } = submission.answers;
  const named = submission.answers['credit']?.[0] === 'yes' && creditName !== undefined;

  return { ...submission, answers: named ? { ...rest, credit_name: creditName } : rest, email: email?.[0]?.trim() || null };
}

function given(fields: Readonly<Record<string, readonly string[] | undefined>>): Answers {
  return Object.fromEntries(Object.entries(fields).flatMap(([field, values]) => (values === undefined ? [] : [[field, values]])));
}
