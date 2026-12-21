import { describe, expect, it } from 'vitest';

import { RATING_FIELDS } from '../src/contribute/constants';
import { adjustedExperienceDraft } from '../src/contribute/experience-draft';
import { experienceRecap, notes } from '../src/contribute/experience-recap';
import { EXPERIENCE_STEPS, stepOf } from '../src/contribute/experience-steps';
import { experienceErrors, experienceStepErrors, firstOpenExperienceStep, MIN_STORY } from '../src/contribute/experience-validate';
import { experiencePath, EXPERIENCE_PATH } from '../src/contribute/links';
import type { Answers } from '../src/contribute/types';
import { contributeStrings } from '../src/i18n/translate';

const STORY = 'The account opened in two days and the test mode worked at once.';

const COMPLETE: Answers = {
  service: ['some-provider'],
  profile: ['developer'],
  country: ['TG'],
  period: ['from_1_to_3_years'],
  onboarding: ['4'],
  docs: ['5'],
  sandbox: ['na'],
  support: ['3'],
  payouts: ['2'],
  story: [STORY],
  linked: ['no'],
  licence: ['yes'],
};

const fieldsOf = (answers: Answers): string[] => experienceErrors(answers).map(({ field }) => field);

describe('the experience screens', () => {
  it('ask one thing each, from the service to the summary', () => {
    expect(EXPERIENCE_STEPS.map(({ id }) => id)).toEqual(['service', 'profile', 'country', 'period', ...RATING_FIELDS, 'story', 'linked', 'proof', 'you', 'recap']);
    expect(stepOf('service')).toBe(1);
    expect(stepOf('email')).toBe(stepOf('credit_name'));
  });

  it('move on by a press on the cards, and wait for a typed answer', () => {
    const pressed = EXPERIENCE_STEPS.filter(({ pressToContinue }) => pressToContinue).map(({ id }) => id);

    expect(pressed).toEqual(['profile', 'period', ...RATING_FIELDS, 'linked']);
  });
});

describe('experienceErrors', () => {
  it('accepts a complete experience, with or without the optional answers', () => {
    expect(experienceErrors(COMPLETE)).toEqual([]);
    expect(experienceErrors({ ...COMPLETE, proof: ['example.com/shop'], email: ['someone@example.com'], credit: ['yes'], credit_name: ['Awa'] })).toEqual([]);
    expect(firstOpenExperienceStep(COMPLETE)).toBeNull();
  });

  it('lists everything missing from an empty form, in page order', () => {
    expect(fieldsOf({})).toEqual(['service', 'profile', 'country', 'period', ...RATING_FIELDS, 'story', 'linked', 'licence']);
    expect(firstOpenExperienceStep({})).toBe(1);
  });

  it('refuses a note that is not one', () => {
    for (const value of ['0', '6', 'high', '']) expect(experienceErrors({ ...COMPLETE, docs: [value] })).toEqual([{ field: 'docs', code: 'rating' }]);
    for (const value of ['1', '5', 'na']) expect(experienceErrors({ ...COMPLETE, docs: [value] })).toEqual([]);
  });

  it('refuses answers outside the lists', () => {
    expect(fieldsOf({ ...COMPLETE, profile: ['anything'] })).toEqual(['profile']);
    expect(fieldsOf({ ...COMPLETE, period: ['anything'] })).toEqual(['period']);
    expect(fieldsOf({ ...COMPLETE, country: ['Togo'] })).toEqual(['country']);
    expect(fieldsOf({ ...COMPLETE, service: ['../etc'] })).toEqual(['service']);
  });

  it('asks for a story that says something, and not for too much', () => {
    expect(experienceErrors({ ...COMPLETE, story: ['x'.repeat(MIN_STORY - 1)] })).toEqual([{ field: 'story', code: 'story' }]);
    expect(experienceErrors({ ...COMPLETE, story: ['x'.repeat(MIN_STORY)] })).toEqual([]);
    expect(experienceErrors({ ...COMPLETE, story: ['x'.repeat(2001)] })).toEqual([{ field: 'story', code: 'too_long' }]);
  });

  it('takes a proof as a link, and a mistyped one as a mistake', () => {
    expect(experienceErrors({ ...COMPLETE, proof: ['not a link'] })).toEqual([{ field: 'proof', code: 'website' }]);
    expect(experienceErrors({ ...COMPLETE, proof: ['javascript:alert(1)'] })).toEqual([{ field: 'proof', code: 'website' }]);
    expect(experienceErrors({ ...COMPLETE, proof: [`https://example.com/${'a'.repeat(500)}`] })).toEqual([{ field: 'proof', code: 'too_long' }]);
  });

  it('applies the rules of the other forms to the visitor', () => {
    expect(experienceErrors({ ...COMPLETE, email: ['someone@'] })).toEqual([{ field: 'email', code: 'email' }]);
    expect(experienceErrors({ ...COMPLETE, credit: ['yes'] })).toEqual([{ field: 'credit_name', code: 'credit_name' }]);
    expect(experienceErrors({ ...COMPLETE, credit: ['yes'], credit_name: ['x'.repeat(61)] })).toEqual([{ field: 'credit_name', code: 'too_long' }]);
    expect(experienceErrors({ ...COMPLETE, linked: [] })).toEqual([{ field: 'linked', code: 'linked' }]);
    expect(experienceErrors({ ...COMPLETE, licence: ['no'] })).toEqual([{ field: 'licence', code: 'licence' }]);
  });

  it('checks a screen with its own answers only', () => {
    expect(experienceStepErrors(stepOf('story'), { ...COMPLETE, story: [] })).toEqual([{ field: 'story', code: 'story' }]);
    expect(experienceStepErrors(stepOf('story'), {})).toHaveLength(1);
    expect(experienceStepErrors(stepOf('proof'), {})).toEqual([]);
    expect(experienceStepErrors(stepOf('licence'), { ...COMPLETE, licence: [] })).toEqual([{ field: 'licence', code: 'licence' }]);
    expect(experienceStepErrors(99, {})).toEqual([]);
  });

  it('has a message in both languages for every refusal', () => {
    const codes = new Set(experienceErrors({ ...COMPLETE, proof: ['x y'], email: ['a'], story: [], docs: [], licence: [], linked: [], profile: [], country: [], period: [], service: [] }).map(({ code }) => code));

    for (const locale of ['en', 'fr'] as const) for (const code of codes) expect(contributeStrings(locale).common.errors[code]).not.toBe('');
  });
});

describe('the address and the draft', () => {
  const KNOWN = ['some-provider', 'other-provider'];

  it('builds the address of a service', () => {
    expect(experiencePath('some-provider')).toBe(`${EXPERIENCE_PATH}?service=some-provider`);
    expect(experiencePath()).toBe(EXPERIENCE_PATH);
  });

  it('chooses the service the address names', () => {
    expect(adjustedExperienceDraft({}, 'some-provider', KNOWN)).toEqual({ service: ['some-provider'], ...cleared() });
  });

  it('forgets what was said about another service, and keeps what the visitor said about themselves', () => {
    const draft: Answers = { ...COMPLETE, service: ['other-provider'], proof: ['https://example.com'] };
    const adjusted = adjustedExperienceDraft(draft, 'some-provider', KNOWN);

    expect(adjusted['service']).toEqual(['some-provider']);
    expect(adjusted['profile']).toEqual(['developer']);
    expect(adjusted['country']).toEqual(['TG']);
    for (const field of ['docs', 'story', 'proof', 'linked', 'period', 'licence']) expect(adjusted[field]).toEqual([]);
  });

  it('keeps a draft about the same service as it is', () => {
    expect(adjustedExperienceDraft(COMPLETE, 'some-provider', KNOWN)).toBe(COMPLETE);
  });

  it('ignores an address that names nothing or an unknown service', () => {
    expect(adjustedExperienceDraft(COMPLETE, null, KNOWN)).toBe(COMPLETE);
    expect(adjustedExperienceDraft(COMPLETE, 'nobody', KNOWN)).toBe(COMPLETE);
  });
});

describe('the summary', () => {
  const names = { service: 'Some Provider', country: 'Togo' };

  it('writes every answer in French, one line each', () => {
    const rows = experienceRecap({ ...COMPLETE, proof: ['https://example.com/shop'], email: ['someone@example.com'], credit: ['yes'], credit_name: ['Awa'] }, names, contributeStrings('fr'));
    const text = Object.fromEntries(rows.map(({ key, text: value }) => [key, value]));

    expect(text['service']).toBe('Some Provider');
    expect(text['profile']).toBe('Un développeur ou un freelance');
    expect(text['country']).toBe('Togo');
    expect(text['period']).toBe('De 1 à 3 ans');
    expect(text['notes']).toBe('Compte\u00a0: 4 sur 5\nDoc\u00a0: 5 sur 5\nMode test\u00a0: Pas concerné\nSupport\u00a0: 3 sur 5\nVersements\u00a0: 2 sur 5');
    expect(text['story']).toBe(STORY);
    expect(text['proof']).toBe('https://example.com/shop');
    expect(text['contact']).toBe('Awa · avec e-mail');
  });

  it('writes the visitor who stays anonymous, in English', () => {
    const text = Object.fromEntries(experienceRecap({ ...COMPLETE, linked: ['yes'] }, names, contributeStrings('en')).map(({ key, text: value }) => [key, value]));

    expect(text['linked']).toBe('Works for the provider');
    expect(text['proof']).toBe('None');
    expect(text['contact']).toBe('Not credited · no email');
    expect(notes(COMPLETE, contributeStrings('en').experience)).toContain('Account\u00a0: 4 out of 5');
  });

  it('sends each row to the screen that answers it', () => {
    const rows = experienceRecap(COMPLETE, names, contributeStrings('fr'));

    expect(rows.map(({ key, step }) => [key, step])).toEqual([['service', 1], ['profile', 2], ['country', 3], ['period', 4], ['notes', 5], ['story', 10], ['linked', 11], ['proof', 12], ['contact', 13]]);
  });
});

function cleared(): Answers {
  return Object.fromEntries([...RATING_FIELDS, 'period', 'story', 'proof', 'linked', 'licence'].map((field) => [field, []]));
}
