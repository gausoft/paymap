import { Challenge } from './challenge';
import { DRAFT_KEYS, STEPS } from './constants';
import { need, pageLocale } from './dom';
import { Draft } from './draft';
import type { WizardHooks, WizardTexts } from './form-types';
import { receivedAt, today } from './moment';
import { send } from './send';
import type { Answers, ContributionKind, FieldError, StepNumber } from './types';
import { stepErrors } from './validate';

/** A guided form: one step at a time, answers checked at each step and kept in the browser until they are sent. */
export class Wizard {
  private readonly form: HTMLFormElement;

  private readonly draft: Draft;

  private readonly challenge: Challenge;

  private id = crypto.randomUUID();

  private lastSent = '';

  private step: StepNumber = 1;

  private sending = false;

  constructor(
    private readonly root: HTMLElement,
    private readonly kind: ContributionKind,
    private readonly texts: WizardTexts,
    private readonly hooks: WizardHooks,
  ) {
    this.form = need(root, '[data-form]');
    this.draft = new Draft(DRAFT_KEYS[kind]);

    const holder = need(root, '[data-challenge]');
    this.challenge = new Challenge(holder, holder.dataset['challenge'] ?? '', pageLocale());
  }

  /** Restores the draft, adjusted to what the address asks for, then opens the first step. */
  start(adjust: (draft: Answers) => Answers): void {
    this.restore(adjust(this.draft.read()));

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.next();
    });
    this.form.addEventListener('input', () => this.changed());
    this.form.addEventListener('change', () => this.changed());
    this.form.addEventListener('click', (event) => this.onGo(event));
    need(this.root, '[data-back]').addEventListener('click', (event) => this.back(event));
    window.addEventListener('hashchange', () => this.show(this.reachable(), true));

    need<HTMLInputElement>(this.form, '[data-credit]').addEventListener('change', () => this.toggleCredit());
    this.unfoldHelp(window.matchMedia('(min-width: 1180px)'));
    for (const day of this.form.querySelectorAll<HTMLInputElement>('input[type="date"]')) day.max = today();
    this.form.hidden = false;
    need(this.root, '[data-progress]').hidden = false;
    this.show(this.reachable(), false);
  }

  answers(): Answers {
    const entries = [...new FormData(this.form)].filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== '');
    const answers: Record<string, string[]> = {};
    for (const [field, value] of entries) (answers[field] ??= []).push(value);
    // A name typed, then taken back, is not sent.
    if (answers['credit'] === undefined) delete answers['credit_name'];

    return answers;
  }

  /** Called after any change the browser does not announce itself. */
  changed(): void {
    need(this.root, '[data-saved]').hidden = !this.draft.write(this.answers());
    this.clearErrors([...this.form.querySelectorAll<HTMLElement>('[data-error]:not([hidden])')].filter((line) => !this.errors(this.step).some(({ field }) => field === line.dataset['error'])));
  }

  /** On wide screens the help is a plain panel that cannot be folded. */
  private unfoldHelp(wide: MediaQueryList): void {
    const help = need<HTMLDetailsElement>(this.root, '[data-how]');
    const apply = (): void => {
      help.open = wide.matches;
      need(help, 'summary').tabIndex = wide.matches ? -1 : 0;
    };

    wide.addEventListener('change', apply);
    apply();
  }

  private restore(answers: Answers): void {
    for (const element of this.form.elements) {
      if (element instanceof HTMLInputElement && (element.type === 'radio' || element.type === 'checkbox')) {
        element.checked = answers[element.name]?.includes(element.value) ?? false;
      } else if ((element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) && element.name !== '') {
        element.value = answers[element.name]?.[0] ?? '';
      }
    }

    this.toggleCredit();
    this.hooks.restored(answers);
  }

  private async next(): Promise<void> {
    if (this.sending) return;

    const errors = this.errors(this.step);
    this.showErrors(errors);
    if (errors.length > 0) return;

    if (this.step < 4) location.hash = `#step-${this.step + 1}`;
    else await this.send();
  }

  private async send(): Promise<void> {
    const open = STEPS.find((step) => this.errors(step).length > 0);
    if (open !== undefined) {
      location.hash = `#step-${open}`;

      return;
    }

    const label = need(this.root, '[data-next-label]');
    const button = need<HTMLButtonElement>(this.root, '[data-next]');
    this.sending = true;
    button.setAttribute('aria-busy', 'true');
    label.textContent = this.texts.common.sending;
    need(this.root, '[data-failed]').hidden = true;

    const answers = this.answers();
    this.identify(JSON.stringify(answers));
    const challenge = await this.challenge.proof();
    const sent = challenge !== null && (await send({ id: this.id, kind: this.kind, locale: pageLocale(), challenge, answers }));

    this.sending = false;
    button.removeAttribute('aria-busy');
    if (sent) {
      this.finish();
    } else {
      this.challenge.renew();
      label.textContent = this.texts.common.retry;
      const failed = need(this.root, '[data-failed]');
      failed.hidden = false;
      failed.focus();
      failed.scrollIntoView({ block: 'center' });
    }
  }

  /** Sending the same answers again is the same contribution. Changed answers are another one. */
  private identify(answers: string): void {
    if (this.lastSent !== '' && this.lastSent !== answers) this.id = crypto.randomUUID();

    this.lastSent = answers;
  }

  private finish(): void {
    this.draft.clear();
    this.form.reset();
    need(this.root, '[data-page]').hidden = true;
    need(this.root, '[data-received]').textContent = receivedAt(new Date(), pageLocale());

    const done = need(this.root, '[data-done]');
    done.hidden = false;
    need(done, 'h1').focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }

  private onGo(event: MouseEvent): void {
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-go]') : null;

    if (link !== null) location.hash = `#step-${link.dataset['go']}`;
  }

  /** The first step goes back to the choice of forms, the others to the step before. */
  private back(event: Event): void {
    if (this.step === 1) return;

    event.preventDefault();
    location.hash = `#step-${this.step - 1}`;
  }

  /** The step the address names, or the first one that is not finished before it. */
  private reachable(): StepNumber {
    const wanted = STEPS.find((step) => location.hash === `#step-${step}`) ?? 1;

    return STEPS.find((step) => step < wanted && this.errors(step).length > 0) ?? wanted;
  }

  private show(step: StepNumber, moved: boolean): void {
    this.step = step;
    this.alignAddress();
    need(this.root, '[data-challenge]').hidden = step !== 4;
    if (step === 4) {
      this.hooks.recap(this.answers());
      this.challenge.open();
    }

    for (const section of this.form.querySelectorAll<HTMLElement>('[data-step]')) section.hidden = Number(section.dataset['step']) !== step;
    for (const mark of this.root.querySelectorAll<HTMLElement>('[data-step-mark]')) {
      const number = Number(mark.dataset['stepMark']);
      mark.classList.toggle('past', number < step);
      mark.classList.toggle('on', number === step);
      if (number === step) mark.setAttribute('aria-current', 'step');
      else mark.removeAttribute('aria-current');
    }

    const { progress, send: sendLabel, next } = this.texts.common;
    need(this.root, '[data-progress-text]').textContent = progress.replace('{step}', String(step)).replace('{name}', this.texts.form.steps[step - 1] ?? '');
    need(this.root, '[data-progress] b').style.width = `${step * 25}%`;
    need(this.root, '[data-next-label]').textContent = step === 4 ? sendLabel : next;
    need(this.root, '[data-failed]').hidden = true;
    this.showErrors([]);

    if (moved) {
      need(this.form, `[data-step="${step}"] h2`).focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }

  /** The address always names the step on screen, or moving on to the step it already names would do nothing. */
  private alignAddress(): void {
    const hash = this.step === 1 ? '' : `#step-${this.step}`;

    if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
  }

  private errors(step: StepNumber): FieldError[] {
    const answers = this.answers();

    return [...stepErrors(this.kind, step, answers, today()), ...(this.hooks.extraErrors?.(step, answers) ?? [])];
  }

  private showErrors(errors: readonly FieldError[]): void {
    this.clearErrors([...this.form.querySelectorAll<HTMLElement>('[data-error]')]);

    for (const { field, code } of errors) {
      const line = need(this.form, `[data-error="${field}"]`);
      need(line, 'span:last-child').textContent = this.texts.errors[code];
      line.hidden = false;
      this.fieldInput(field)?.setAttribute('aria-invalid', 'true');
    }

    this.countErrors();
    if (errors[0] !== undefined) this.fieldInput(errors[0].field)?.focus();
  }

  private clearErrors(lines: readonly HTMLElement[]): void {
    for (const line of lines) {
      line.hidden = true;
      this.fieldInput(line.dataset['error'] ?? '')?.removeAttribute('aria-invalid');
    }

    this.countErrors();
  }

  /** The count follows the messages still on screen. */
  private countErrors(): void {
    const count = this.form.querySelectorAll('[data-error]:not([hidden])').length;
    const summary = need(this.root, '[data-to-fix]');
    const { one, other } = this.texts.common.toFix;

    summary.hidden = count === 0;
    need(summary, '[data-to-fix-count]').textContent = (count === 1 ? one : other).replace('{count}', String(count));
  }

  private fieldInput(field: string): HTMLElement | null {
    return this.form.querySelector<HTMLElement>(`[data-field="${field}"] :is(input:not([type="hidden"]), textarea)`);
  }

  private toggleCredit(): void {
    const wanted = need<HTMLInputElement>(this.form, '[data-credit]').checked;
    need(this.form, '[data-credit-name]').hidden = !wanted;
  }
}
