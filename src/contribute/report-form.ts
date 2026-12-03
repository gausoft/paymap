import { drawLogo, need, pageData, pickedLabels, writeRecap } from './dom';
import { FeeField } from './fee-field';
import type { WizardTexts } from './form-types';
import { shortAddress } from './listed';
import { shortDay } from './moment';
import { ServiceField } from './service-field';
import type { Answers, FamilyTag, ProviderOption } from './types';
import { first } from './validate';
import { Wizard } from './wizard';

interface ReportOptions {
  readonly providers: readonly ProviderOption[];
  readonly families: Readonly<Record<string, FamilyTag>>;
}

/** Opens "Report a fact". The address may name the provider and the subject. */
export function openReportForm(): void {
  const root = document.querySelector<HTMLElement>('[data-wizard="report"]');
  if (root === null) return;

  const { providers, families } = pageData<ReportOptions>(root, '[data-options]');
  const texts = pageData<WizardTexts>(root, '[data-texts]');
  const form = need<HTMLFormElement>(root, '[data-form]');
  const changed = (): void => wizard.changed();
  const fee = new FeeField(form, changed);
  const topicIsFees = (): boolean => form.querySelector<HTMLInputElement>('input[name="topic"]:checked')?.value === 'fees';
  const service = new ServiceField(form, providers, families, (provider) => {
    fee.offer(provider, topicIsFees());
    changed();
  });

  form.addEventListener('change', (event) => {
    if (event.target instanceof HTMLInputElement && event.target.name === 'topic') {
      fee.offer(service.current(), topicIsFees());
      changed();
    }
  });

  const wizard = new Wizard(root, 'report', texts, {
    recap: (answers) => writeReportRecap(form, service.current(), answers, texts),
    restored: (answers) => {
      service.choose(first(answers, 'service'), false);
      fee.offer(service.current(), topicIsFees());
      fee.restore(first(answers, 'shown'));
    },
  });

  wizard.start((draft) => adjustedDraft(draft, providers));
}

/** The provider the address names replaces a draft about another one. What the visitor said about themselves stays. */
function adjustedDraft(draft: Answers, providers: readonly ProviderOption[]): Answers {
  const query = new URLSearchParams(location.search);
  const provider = providers.find(({ slug }) => slug === query.get('provider'));
  if (provider === undefined) return draft;

  const about = first(draft, 'service') === provider.slug ? {} : { service: [provider.slug], topic: [], shown: [], shown_rate: [], value: [], source: [], seen_on: [], licence: [] };
  const topic = query.get('topic');

  return { ...draft, ...about, ...(topic === null ? {} : { topic: [topic] }) };
}

function writeReportRecap(form: HTMLFormElement, provider: ProviderOption | undefined, answers: Answers, { common }: WizardTexts): void {
  const before = first(answers, 'shown_rate');
  const place = first(answers, 'shown').split(' · ').slice(0, 2).join(', ');
  const day = first(answers, 'seen_on');
  const credit = first(answers, 'credit') === 'yes' ? first(answers, 'credit_name') : '';
  const link = first(answers, 'linked') === 'yes' ? common.isLinked : common.notLinked;

  drawLogo(need(form, '[data-recap-logo]'), provider?.name ?? '', provider?.mark ?? null);
  writeRecap(form, 'service', provider?.name ?? '');
  writeRecap(form, 'about', [pickedLabels(form, 'topic')[0] ?? '', place].filter(Boolean).join(' · '));
  writeRecap(form, 'before', before);
  writeRecap(form, 'after', first(answers, 'value'));
  writeRecap(form, 'source', shortAddress(first(answers, 'source')));
  writeRecap(form, 'seen', day === '' ? '' : common.seen.replace('{date}', shortDay(day)));
  writeRecap(form, 'credit', credit === '' ? common.anonymous : credit);
  writeRecap(form, 'you', `${link} · ${first(answers, 'email') === '' ? common.withoutEmail : common.withEmail}`);
  need(form, '[data-recap-old]').hidden = before === '';
  need(form, '[data-recap-arrow]').hidden = before === '';
  need(form, '[data-recap="after"]').classList.toggle('long', first(answers, 'value').length > 12);
}
