import { RATING_FIELDS } from '../../src/contribute/constants';
import { countryName } from '../../src/i18n/country-names';
import type { Answers } from '../../src/contribute/types';
import { first } from '../../src/contribute/validate';
import { catalogueStrings, contributeStrings } from '../../src/i18n/translate';
import type { Directory, Entry, Issue } from './types';

/** The public issue of a contribution. It is written field by field, so that nothing private can slip in. */
export function issueText(entry: Entry, directory: Directory): Issue {
  if (entry.kind === 'experience') return experienceIssue(entry, directory);

  return entry.kind === 'report' ? reportIssue(entry, directory) : suggestIssue(entry);
}

/** Hidden in the issue, so that the same contribution is never published twice. */
export function issueMarker(id: string): string {
  return `<!-- contribution ${id} -->`;
}

function reportIssue({ answers }: Entry, directory: Directory): Issue {
  const slug = first(answers, 'service');
  const topic = topicName(first(answers, 'topic'));

  return {
    title: `Correction: ${oneLine(directory.get(slug) ?? slug)}, ${topic}`,
    body: sections([
      ['Service', slug],
      ['What it is about', topic],
      ['What Paymap shows', first(answers, 'shown')],
      ['What it should be', first(answers, 'value')],
      ['Official source', first(answers, 'source')],
      ['Seen on', first(answers, 'seen_on')],
      ...person(answers),
    ]),
    labels: ['correction', 'needs review'],
  };
}

function suggestIssue({ answers }: Entry): Issue {
  const family = first(answers, 'family');
  const families = catalogueStrings('en').families;

  return {
    title: `New provider: ${oneLine(first(answers, 'name'))}`,
    body: sections([
      ['Name', first(answers, 'name')],
      ['Website', first(answers, 'website')],
      ['Type', isFamily(family, families) ? families[family].one : 'Not known'],
      ['Countries', (answers['countries'] ?? []).map((code) => countryName('en', code)).join(', ')],
      ['Payment methods', (answers['methods'] ?? []).join(', ')],
      ['Official links', first(answers, 'links')],
      ...person(answers),
    ]),
    labels: ['new provider', 'needs review'],
  };
}

/** The proof of use and the e-mail are not here: they stay in the private space. */
function experienceIssue({ answers }: Entry, directory: Directory): Issue {
  const strings = contributeStrings('en').experience;
  const slug = first(answers, 'service');
  const note = (value: string): string => (value === 'na' ? strings.notConcerned : `${value} out of 5`);

  return {
    title: `Experience: ${oneLine(directory.get(slug) ?? slug)}`,
    body: sections([
      ['Service', slug],
      ['Written by', strings.profiles[first(answers, 'profile') as keyof typeof strings.profiles] ?? ''],
      ['Country of the business', countryName('en', first(answers, 'country'))],
      ['Used for', strings.periods[first(answers, 'period') as keyof typeof strings.periods] ?? ''],
      ...RATING_FIELDS.map((field): readonly [string, string] => [strings.aspects[field].label, note(first(answers, field))]),
      ['What happened', first(answers, 'story')],
      ...person(answers),
    ]),
    labels: ['experience', 'needs review'],
  };
}

function person(answers: Answers): (readonly [string, string])[] {
  return [
    ['Works for this service', first(answers, 'linked')],
    ['Credit', first(answers, 'credit') === 'yes' ? first(answers, 'credit_name') : 'Anonymous'],
  ];
}

/** Each answer in a block of plain text: no mention, image or link a visitor wrote comes alive on GitHub. */
function sections(rows: readonly (readonly [string, string])[]): string {
  const filled = rows.filter(([, text]) => text !== '').map(([title, text]) => `### ${title}\n\n${block(text)}`);

  return ['Sent through the guided form of the site, read by a maintainer, not checked yet.', ...filled].join('\n\n');
}

function block(text: string): string {
  const longest = Math.max(2, ...[...text.matchAll(/`+/g)].map(([run]) => run.length));
  const fence = '`'.repeat(longest + 1);

  return `${fence}text\n${text}\n${fence}`;
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').replace(/[@#<>`]/g, '').trim().slice(0, 80);
}

function topicName(topic: string): string {
  return Object.entries(contributeStrings('en').report.topics).find(([key]) => key === topic)?.[1] ?? topic;
}

function isFamily<T extends object>(key: string, families: T): key is Extract<keyof T, string> {
  return Object.hasOwn(families, key);
}
