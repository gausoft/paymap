import type { ContributeStrings } from '../i18n/contribute-types';
import { CountryField } from './country-field';
import { need, pageData, pickedLabels, writeRecap } from './dom';
import type { WizardTexts } from './form-types';
import { listedUnder, shortAddress, siteName } from './listed';
import type { Answers, CountryOption, ListedProvider } from './types';
import { first, linkLines } from './validate';
import { Wizard } from './wizard';

interface SuggestOptions {
  readonly listed: readonly ListedProvider[];
  readonly countries: readonly CountryOption[];
}

type SuggestTexts = WizardTexts & { readonly form: ContributeStrings['suggest'] };

/** Opens "Suggest a provider". A provider that is already listed is said so as its name is typed. */
export function openSuggestForm(): void {
  const root = document.querySelector<HTMLElement>('[data-wizard="suggest"]');
  if (root === null) return;

  const { listed, countries } = pageData<SuggestOptions>(root, '[data-options]');
  const texts = pageData<SuggestTexts>(root, '[data-texts]');
  const form = need<HTMLFormElement>(root, '[data-form]');
  const name = need<HTMLInputElement>(form, 'input[name="name"]');
  const places = new CountryField(form, countries, texts.common.remove, () => wizard.changed());
  const notice = (): void => writeNotice(form, listedUnder(name.value, listed), texts);

  name.addEventListener('input', notice);

  const wizard = new Wizard(root, 'suggest', texts, {
    recap: (answers) => writeSuggestRecap(form, places, answers, texts),
    restored: (answers) => {
      places.set(answers['countries'] ?? []);
      notice();
    },
    extraErrors: (step, answers) => (step === 1 && listedUnder(first(answers, 'name'), listed) !== undefined ? [{ field: 'name', code: 'listed' }] : []),
  });

  wizard.start((draft) => draft);
}

function writeNotice(form: HTMLFormElement, provider: ListedProvider | undefined, { form: t }: SuggestTexts): void {
  const notice = need(form, '[data-listed]');
  notice.hidden = provider === undefined;
  if (provider === undefined) return;

  need(notice, '[data-listed-name]').textContent = t.listed.replace('{name}', provider.name);
  need<HTMLAnchorElement>(notice, '[data-listed-sheet]').href = provider.href;
  const report = need<HTMLAnchorElement>(notice, '[data-listed-report]');
  report.search = new URLSearchParams({ provider: provider.slug }).toString();
}

function writeSuggestRecap(form: HTMLFormElement, places: CountryField, answers: Answers, { common }: SuggestTexts): void {
  const given = (text: string): string => (text === '' ? common.notGiven : text);
  const credit = first(answers, 'credit') === 'yes' ? first(answers, 'credit_name') : '';

  writeRecap(form, 'name', first(answers, 'name'));
  writeRecap(form, 'website', siteName(first(answers, 'website')));
  writeRecap(form, 'family', pickedLabels(form, 'family')[0] ?? '');
  writeRecap(form, 'countries', given(places.names().map((country) => country.name).join(', ')));
  writeRecap(form, 'methods', given(pickedLabels(form, 'methods').join(', ')));
  writeRecap(form, 'links', linkLines(answers).map(shortAddress).join(', '));
  writeRecap(form, 'linked', first(answers, 'linked') === 'yes' ? common.yes : common.no);
  writeRecap(form, 'email', given(first(answers, 'email')));
  writeRecap(form, 'credit', credit === '' ? common.anonymous : credit);
}
