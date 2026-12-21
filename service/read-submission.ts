import { z } from 'zod';

import { METHODS, PERIODS, PROFILES, RATING_VALUES, STEPS } from '../src/contribute/constants';
import { experienceErrors } from '../src/contribute/experience-validate';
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

const rating = z.array(z.enum(RATING_VALUES)).length(1).optional();

const experience = z.strictObject({
  service: z.array(z.string().regex(/^[a-z0-9][a-z0-9-]{0,79}$/)).length(1),
  profile: z.array(z.enum(PROFILES)).length(1).optional(),
  country: z.array(z.string().regex(/^[A-Z]{2}$/)).length(1).optional(),
  period: z.array(z.enum(PERIODS)).length(1).optional(),
  onboarding: rating,
  docs: rating,
  sandbox: rating,
  support: rating,
  payouts: rating,
  story: one(2000),
  proof: one(500),
  ...you,
});

const ANSWERS = { report, suggest, experience } as const;

const envelope = { id: z.uuid().toLowerCase(), locale: z.enum(['en', 'fr']), challenge: z.string().min(1).max(MAX_TOKEN) };

const submission = z.discriminatedUnion('kind', [
  z.strictObject({ ...envelope, kind: z.literal('report'), answers: report }),
  z.strictObject({ ...envelope, kind: z.literal('suggest'), answers: suggest }),
  z.strictObject({ ...envelope, kind: z.literal('experience'), answers: experience }),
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
  if (kind === 'experience') return experienceErrors(answers);

  // It may already be tomorrow where the visitor is.
  const latest = new Date(now.getTime() + 14 * 3_600_000).toISOString().slice(0, 10);

  return STEPS.flatMap((step) => stepErrors(kind, step, answers, latest));
}

/** Answers whose fields have the expected shape, or `null`. */
export function readAnswers(kind: ContributionKind, raw: unknown): Answers | null {
  const parsed = ANSWERS[kind].safeParse(raw);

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
