import { Challenge } from './challenge';
import { DRAFT_KEYS } from './constants';
import { need, pageLocale } from './dom';
import { Draft } from './draft';
import { EXPERIENCE_STEPS } from './experience-steps';
import { experienceStepErrors, firstOpenExperienceStep } from './experience-validate';
import type { ExperienceHooks, ExperienceTexts } from './form-types';
import { receivedAt } from './moment';
import { send } from './send';
import type { Answers, FieldError } from './types';

/** A pause after a press on a card, long enough to see the card take the choice. */
const PRESS_PAUSE = 220;

const LAST = EXPERIENCE_STEPS.length;

/** The experience form: one question at a time, checked at each screen, kept in the browser until it is sent. */
export class ExperienceFlow {
  private readonly form: HTMLFormElement;

  private readonly draft = new Draft(DRAFT_KEYS.experience);

  private readonly challenge: Challenge;

  private id = crypto.randomUUID();

  private lastSent = '';

  private step = 1;

  private initial = 1;

  private sending = false;

  /** The move a press has planned. A press on a label is heard twice, and must move once. */
  private planned = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly texts: ExperienceTexts,
    private readonly hooks: ExperienceHooks,
  ) {
    this.form = need(root, '[data-form]');

    const holder = need(root, '[data-challenge]');
    this.challenge = new Challenge(holder, holder.dataset['challenge'] ?? '', pageLocale());
  }

  /** Restores the draft as `adjust` leaves it, then opens `initial`, or the screen the address names. */
  start(adjust: (draft: Answers) => Answers, initial: number): void {
    this.initial = initial;
    this.restore(adjust(this.draft.read()));

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      void this.next();
    });
    this.form.addEventListener('input', () => this.changed());
    this.form.addEventListener('change', () => this.changed());
    this.form.addEventListener('click', (event) => this.onClick(event));
    need(this.root, '[data-back]').addEventListener('click', (event) => this.back(event));
    window.addEventListener('hashchange', () => this.show(this.reachable(), true));

    this.form.hidden = false;
    need(this.root, '[data-progress]').hidden = false;
    this.show(this.reachable(), false);
  }

  /** Every answer given. A name typed, then taken back, is not sent. */
  answers(): Answers {
    const entries = [...new FormData(this.form)].filter((entry): entry is [string, string] => typeof entry[1] === 'string' && entry[1].trim() !== '');
    const answers: Record<string, string[]> = {};
    for (const [field, value] of entries) (answers[field] ??= []).push(value);
    if (answers['credit'] === undefined) delete answers['credit_name'];

    return answers;
  }

  /** Called after any change the browser does not announce itself. */
  changed(): void {
    need(this.root, '[data-saved]').hidden = !this.draft.write(this.answers());
    this.toggleCredit();
    this.countStory();
    this.clearErrors([...this.form.querySelectorAll<HTMLElement>('[data-error]:not([hidden])')].filter((line) => !this.errors(this.step).some(({ field }) => field === line.dataset['error'])));
  }

  private restore(answers: Answers): void {
    for (const element of this.form.elements) {
      if (element instanceof HTMLInputElement && (element.type === 'radio' || element.type === 'checkbox')) {
        element.checked = answers[element.name]?.includes(element.value) ?? false;
      } else if ((element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement || element instanceof HTMLSelectElement) && element.name !== '') {
        element.value = answers[element.name]?.[0] ?? '';
      }
    }

    this.toggleCredit();
    this.countStory();
    this.hooks.restored(answers);
  }

  private async next(): Promise<void> {
    if (this.sending) return;

    const errors = this.errors(this.step);
    this.showErrors(errors);
    if (errors.length > 0) return;

    if (this.step < LAST) location.hash = `#step-${this.step + 1}`;
    else await this.send();
  }

  private async send(): Promise<void> {
    const open = firstOpenExperienceStep(this.answers());
    if (open !== null) {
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
    const sent = challenge !== null && (await send({ id: this.id, kind: 'experience', locale: pageLocale(), challenge, answers }));

    this.sending = false;
    button.removeAttribute('aria-busy');
    if (sent) this.finish();
    else this.failed(label);
  }

  private failed(label: HTMLElement): void {
    this.challenge.renew();
    label.textContent = this.texts.common.retry;

    const failed = need(this.root, '[data-failed]');
    failed.hidden = false;
    failed.focus();
    failed.scrollIntoView({ block: 'center' });
  }

  /** Sending the same answers again is the same review. Changed answers are another one. */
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

  /** A press of the pointer on a card moves on by itself. A key does not: it only changes the choice. */
  private onClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target : null;
    const go = target?.closest<HTMLElement>('[data-go]');
    if (go !== null && go !== undefined) {
      location.hash = `#step-${go.dataset['go']}`;

      return;
    }

    const pressed = target?.closest('.cf-radio, .ex-note') ?? null;
    if (pressed !== null && event.detail > 0 && EXPERIENCE_STEPS[this.step - 1]?.pressToContinue === true) this.planNext();
  }

  private planNext(): void {
    window.clearTimeout(this.planned);
    this.planned = window.setTimeout(() => void this.next(), PRESS_PAUSE);
  }

  /** The first screen goes back to where the visitor came from, the others to the screen before. */
  private back(event: Event): void {
    if (this.step === this.initial) return;

    event.preventDefault();
    location.hash = `#step-${this.step - 1}`;
  }

  /** The screen the address names, or the first one that is not finished before it. */
  private reachable(): number {
    const named = /^#step-(\d+)$/.exec(location.hash)?.[1];
    const wanted = named === undefined ? this.initial : Math.min(Math.max(Number(named), 1), LAST);

    return Array.from({ length: wanted - 1 }, (_, index) => index + 1).find((step) => this.errors(step).length > 0) ?? wanted;
  }

  private show(step: number, moved: boolean): void {
    this.step = step;
    this.alignAddress();
    need(this.root, '[data-challenge]').hidden = step !== LAST;
    if (step === LAST) {
      this.hooks.recap(this.answers());
      this.challenge.open();
    }

    for (const section of this.form.querySelectorAll<HTMLElement>('[data-step]')) section.hidden = Number(section.dataset['step']) !== step;

    const { common, experience } = this.texts;
    need(this.root, '[data-progress-text]').textContent = experience.progress.replace('{step}', String(step)).replace('{total}', String(LAST));
    need(this.root, '[data-progress] b').style.width = `${(step / LAST) * 100}%`;
    need(this.root, '[data-next-label]').textContent = step === LAST ? common.send : common.next;
    need(this.root, '[data-failed]').hidden = true;
    this.showErrors([]);
    this.root.classList.toggle('ex-started', step > this.initial);
    this.hooks.shown(step);

    if (moved) {
      need(this.form, `[data-step="${step}"] h2`).focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  }

  /** The address always names the screen on show, so that going back and forth with the browser works. */
  private alignAddress(): void {
    const hash = this.step === this.initial ? '' : `#step-${this.step}`;

    if (location.hash !== hash) history.replaceState(history.state, '', `${location.pathname}${location.search}${hash}`);
  }

  private errors(step: number): FieldError[] {
    return experienceStepErrors(step, this.answers());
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
    return this.form.querySelector<HTMLElement>(`[data-field="${field}"] :is(input:not([type="hidden"]), textarea, select)`);
  }

  private toggleCredit(): void {
    need(this.form, '[data-credit-name]').hidden = !need<HTMLInputElement>(this.form, '[data-credit]').checked;
  }

  private countStory(): void {
    const length = need<HTMLTextAreaElement>(this.form, 'textarea[name="story"]').value.trim().length;

    need(this.root, '[data-story-count]').textContent = this.texts.experience.storyCount.replace('{count}', String(length));
  }
}
