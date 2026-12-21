import type { ContributeStrings } from '../i18n/contribute-types';
import { RATING_FIELDS } from './constants';
import { stepOf } from './experience-steps';
import type { Answers } from './types';
import { first } from './validate';

/** One line of the summary, and the screen where it is corrected. */
export interface RecapRow {
  readonly key: string;
  readonly step: number;
  readonly text: string;
}

/** Names that only the page knows: the provider and the country as the visitor read them. */
export interface RecapNames {
  readonly service: string;
  readonly country: string;
}

type Texts = Pick<ContributeStrings, 'experience' | 'common'>;

/** The summary of an experience, as plain text rows that are written with `textContent`, never as markup. */
export function experienceRecap(answers: Answers, names: RecapNames, { experience, common }: Texts): RecapRow[] {
  const profile = experience.profiles[first(answers, 'profile') as keyof typeof experience.profiles];
  const period = experience.periods[first(answers, 'period') as keyof typeof experience.periods];

  return [
    row('service', 'service', names.service),
    row('profile', 'profile', profile ?? ''),
    row('country', 'country', names.country),
    row('period', 'period', period ?? ''),
    row('notes', 'onboarding', notes(answers, experience)),
    row('story', 'story', first(answers, 'story')),
    row('linked', 'linked', first(answers, 'linked') === 'yes' ? common.isLinked : common.notLinked),
    row('proof', 'proof', first(answers, 'proof') || experience.recap.none),
    row('contact', 'email', contact(answers, common)),
  ];
}

/** One line per aspect: `Account: 4 out of 5`. */
export function notes(answers: Answers, experience: Texts['experience']): string {
  return RATING_FIELDS.map((field) => `${experience.aspects[field].short}\u00a0: ${rated(first(answers, field), experience)}`).join('\n');
}

function rated(value: string, experience: Texts['experience']): string {
  return value === 'na' || value === '' ? experience.notConcerned : experience.ratingValue.replace('{value}', value);
}

function contact(answers: Answers, common: Texts['common']): string {
  const credit = first(answers, 'credit') === 'yes' ? first(answers, 'credit_name') : common.anonymous;
  const email = first(answers, 'email') === '' ? common.withoutEmail : common.withEmail;

  return `${credit} · ${email}`;
}

function row(key: string, field: string, text: string): RecapRow {
  return { key, step: stepOf(field), text };
}
