import { drawLogo, need, pageData } from './dom';
import { adjustedExperienceDraft } from './experience-draft';
import { ExperienceFlow } from './experience-flow';
import { experienceRecap } from './experience-recap';
import type { ExperienceTexts } from './form-types';
import { ServiceField } from './service-field';
import type { Answers, FamilyTag, ProviderOption } from './types';
import { first } from './validate';

interface ExperienceOptions {
  readonly providers: readonly ProviderOption[];
  readonly families: Readonly<Record<string, FamilyTag>>;
}

/** Opens "Share your experience". The address may name the service, already chosen then. */
export function openExperienceForm(): void {
  const root = document.querySelector<HTMLElement>('[data-experience]');
  if (root === null) return;

  const { providers, families } = pageData<ExperienceOptions>(root, '[data-options]');
  const texts = pageData<ExperienceTexts>(root, '[data-texts]');
  const form = need<HTMLFormElement>(root, '[data-form]');
  const named = new URLSearchParams(location.search).get('service');
  const known = providers.find(({ slug }) => slug === named);

  const service = new ServiceField(form, providers, families, () => flow.changed());
  const flow = new ExperienceFlow(root, texts, {
    restored: (answers) => service.choose(first(answers, 'service'), false),
    recap: (answers) => writeRecap(root, service.current()?.name ?? '', form, answers, texts),
    shown: (step) => showContext(root, service.current(), step),
  });

  // Coming from the sheet, the first screen is the sheet, not the choice of a service.
  if (known !== undefined) need<HTMLAnchorElement>(root, '[data-back]').href = known.href;

  flow.start((draft) => adjustedExperienceDraft(draft, named, providers.map(({ slug }) => slug)), known === undefined ? 1 : 2);
}

/** The service stays in view from the second screen on, with a way to change it. */
function showContext(root: HTMLElement, provider: ProviderOption | undefined, step: number): void {
  const context = need(root, '[data-context]');
  context.hidden = provider === undefined || step === 1;
  if (provider === undefined) return;

  drawLogo(need(context, '[data-context-logo]'), provider.name, provider.mark);
  need(context, '[data-context-name]').textContent = provider.name;
}

function writeRecap(root: HTMLElement, service: string, form: HTMLFormElement, answers: Answers, texts: ExperienceTexts): void {
  const picked = need<HTMLSelectElement>(form, 'select[name="country"]').selectedOptions[0];
  const country = picked === undefined || picked.value === '' ? '' : (picked.textContent ?? '');

  for (const { key, text } of experienceRecap(answers, { service, country }, { experience: texts.experience, common: texts.common })) {
    need(root, `[data-recap="${key}"]`).textContent = text;
  }
}
