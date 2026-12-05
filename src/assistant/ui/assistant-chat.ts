import { need, pageData } from '../../contribute/dom';
import { assistantStrings } from '../../i18n/assistant';
import { findServices } from '../engine';
import type { AssistantPayload } from '../payload-types';
import { QUESTION_ORDER, isSettled, nextQuestion } from '../questions';
import { readMessage } from '../read-message';
import type { AssistantPath, Criteria, QuestionId } from '../types';
import { answered, merged } from './chat-criteria';
import type { RenderContext } from './chat-types';
import { clockLabel, listLabel } from './format';
import { optionsFor } from './options';
import { answerHtml } from './render-answer';
import { askHtml, botHtml, doneHtml, foundHtml, gotHtml, meHtml } from './render-ask';
import { Reveal } from './reveal';
import { thinkingLines, type Work } from './thinking-lines';

const EMPTY: Criteria = { country: null, methods: [], amount: null, wanted: [] };

/** Questions whose answer belongs to one country: asked again when the country changes. */
const BY_COUNTRY: readonly QuestionId[] = ['country', 'methods', 'amount'];

/** The question waiting for an answer, and the bubble it sits in. */
interface Pending {
  readonly question: QuestionId;
  readonly bubble: HTMLElement;
  readonly index: number;
  readonly last: boolean;
}

/**
 * The assistant of one page: a first message on the home screen, then a conversation of one
 * question at a time, ending on the services that fit. Everything runs in the browser.
 */
export class AssistantChat {
  private readonly context: RenderContext;
  private readonly path: AssistantPath = 'seller';
  private criteria: Criteria = EMPTY;
  private asked: QuestionId[] = [];
  private pending: Pending | null = null;
  private readonly reveal: Reveal;
  /** While the assistant works, new messages and clicks wait: one turn at a time. */
  private busy = false;

  constructor(private readonly root: HTMLElement) {
    const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';

    this.context = { t: assistantStrings(locale), payload: pageData<AssistantPayload>(root, '[data-assistant-data]'), locale };
    this.reveal = new Reveal(this.thread(), (element) => this.follow(element));
    this.listen();
  }

  private listen(): void {
    for (const form of this.root.querySelectorAll<HTMLFormElement>('form[data-compose]')) {
      const field = need<HTMLTextAreaElement>(form, 'textarea');

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (this.busy) return;
        this.run(() => this.send(field.value));
        field.value = '';
      });
      field.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
          event.preventDefault();
          form.requestSubmit();
        }
      });
    }

    this.root.addEventListener('click', (event) => this.onClick(event));
  }

  private onClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target : null;
    const suggestion = target?.closest<HTMLElement>('[data-suggest]');
    const option = target?.closest<HTMLButtonElement>('.opt');
    const action = target?.closest<HTMLElement>('[data-action]')?.dataset['action'];

    if (this.busy) return;
    if (suggestion !== null && suggestion !== undefined) this.run(() => this.send(suggestion.dataset['suggest'] ?? ''));
    else if (option !== null && option !== undefined) this.toggle(option);
    else if (action === 'confirm') this.run(() => this.confirm());
    else if (action === 'skip') this.run(() => this.finish(this.pending?.last === true ? this.context.t.showAnyway : this.context.t.skip));
    else if (action === 'reset') this.reset();
  }

  /** One turn at a time. Marked busy, the live region waits for whole messages before reading them. */
  private run(turn: () => Promise<void>): void {
    this.setBusy(true);
    turn()
      .catch((error: unknown) => console.error(error))
      .finally(() => this.setBusy(false));
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    this.thread().setAttribute('aria-busy', String(busy));
    this.root.querySelectorAll<HTMLButtonElement>('[data-compose] .send').forEach((button) => (button.disabled = busy));
  }

  private async send(text: string): Promise<void> {
    const message = text.trim();

    if (message === '') return;

    const thread = this.thread();
    const first = thread.childElementCount === 0;

    if (first) this.open(message);

    thread.insertAdjacentHTML('beforeend', meHtml(message, this.now()));

    const reading = readMessage(message, this.context.payload.reference, this.criteria.country);
    const before = this.criteria;
    const waiting = this.pending !== null;

    this.criteria = merged(before, reading);
    if (this.criteria.country !== before.country) this.asked = this.asked.filter((id) => !BY_COUNTRY.includes(id));
    this.settlePending();

    const learnt = JSON.stringify(this.criteria) !== JSON.stringify(before);

    // Nothing new after the answer: say so, without showing the same answer again.
    if (!learnt && !waiting && !first) {
      await this.say(botHtml(`<p>${this.context.t.nothingNew}</p>`, this.now(), ''), 'message');
      this.focusInput();

      return;
    }

    const intro = learnt ? (first ? `<p>${this.context.t.noted}</p>${gotHtml(this.context, this.criteria)}` : '') : `<p>${this.context.t.notRead}</p>`;

    await this.advance(intro, 'message');
  }

  /** The conversation screen replaces the home screen, titled with the first message. */
  private open(message: string): void {
    need(this.root, '[data-home]').hidden = true;
    need(this.root, '[data-chat]').hidden = false;
    window.scrollTo({ top: 0 });
    need<HTMLTextAreaElement>(this.root, '[data-chat] textarea').focus({ preventScroll: true });

    for (const title of this.root.querySelectorAll<HTMLElement>('[data-title]')) title.textContent = message;
  }

  /** A typed message may answer the question waiting: it is then done, otherwise asked again. */
  private settlePending(): void {
    const pending = this.pending;

    if (pending === null) return;

    const block = pending.bubble.querySelector<HTMLElement>('[data-block]');

    if (isSettled(pending.question, this.criteria)) {
      this.asked.push(pending.question);
      if (block !== null) block.outerHTML = doneHtml(this.context, pending.index, pending.question);
    } else {
      block?.remove();
    }

    this.pending = null;
  }

  /** Asks the next question, or answers when none is left. */
  private async advance(intro: string, work: Work): Promise<void> {
    const { t, payload } = this.context;
    const question = nextQuestion(this.path, this.criteria, this.asked);

    if (question === null) {
      await this.answer();

      return;
    }

    const remaining = QUESTION_ORDER[this.path].filter((id) => !this.asked.includes(id) && !isSettled(id, this.criteria)).length;
    const index = this.asked.length + 1;
    const last = remaining === 1;
    const candidates = findServices(payload.services, this.criteria).candidates;
    const multiple = question === 'methods';
    const view = {
      question,
      options: optionsFor(this.context, question, this.criteria),
      multiple,
      index,
      total: this.asked.length + remaining,
      confirm: last ? t.showAnswer(candidates) : t.confirm(0),
      skip: question === 'country' ? '' : last ? t.showAnyway : t.skip,
    };
    const bubble = await this.say(botHtml(intro, this.now(), askHtml(this.context, view)), work);

    this.pending = { question, bubble, index, last };
    bubble.querySelector<HTMLElement>('.opt')?.focus({ preventScroll: true });
  }

  private toggle(option: HTMLButtonElement): void {
    const group = option.closest<HTMLElement>('.opts');
    const multiple = group?.dataset['multiple'] === 'true';
    const pressed = option.getAttribute('aria-pressed') !== 'true';

    if (!multiple) group?.querySelectorAll('.opt').forEach((other) => other.setAttribute('aria-pressed', 'false'));
    option.setAttribute('aria-pressed', String(pressed || !multiple));

    const chosen = group?.querySelectorAll('.opt[aria-pressed="true"]').length ?? 0;
    const button = this.pending?.bubble.querySelector<HTMLButtonElement>('[data-action="confirm"]');

    if (button === null || button === undefined) return;

    const label = button.firstChild;

    button.disabled = chosen === 0;
    if (multiple && this.pending?.last !== true && label !== null) label.textContent = `${this.context.t.confirm(chosen)} `;
  }

  private async confirm(): Promise<void> {
    const pending = this.pending;

    if (pending === null) return;

    const chosen = [...pending.bubble.querySelectorAll<HTMLElement>('.opt[aria-pressed="true"]')];
    const values = chosen.map((option) => option.dataset['value'] ?? '');

    if (values.length === 0) return;

    this.criteria = answered(this.criteria, pending.question, values, this.context.payload);
    await this.finish(listLabel(this.context.payload.numbers, chosen.map((option) => option.dataset['label'] ?? '')));
  }

  /** The question becomes a line, the visitor's answer a message, then the next step. */
  private async finish(reply: string): Promise<void> {
    const pending = this.pending;

    if (pending === null) return;

    const block = pending.bubble.querySelector<HTMLElement>('[data-block]');

    if (block !== null) block.outerHTML = doneHtml(this.context, pending.index, pending.question);
    this.asked.push(pending.question);
    this.pending = null;
    this.thread().insertAdjacentHTML('beforeend', meHtml(reply, this.now()));

    const country = this.context.payload.display.countries.find((entry) => entry.code === this.criteria.country);
    const found = pending.question === 'methods' && country !== undefined && this.criteria.methods.length > 0;

    await this.advance(found ? foundHtml(this.context, findServices(this.context.payload.services, this.criteria), country.name) : '', found ? 'search' : 'reply');
  }

  private async answer(): Promise<void> {
    const findings = findServices(this.context.payload.services, this.criteria);
    const { inner, block } = answerHtml(this.context, this.criteria, findings);
    const after = `<div class="after"><button class="sug" type="button" data-action="reset">${this.context.t.newChat}</button></div>`;

    await this.say(botHtml(inner, this.now(), block, after), 'answer');
    this.focusInput();
  }

  private focusInput(): void {
    need<HTMLTextAreaElement>(this.root, '[data-chat] textarea').focus({ preventScroll: true });
  }

  private reset(): void {
    this.criteria = EMPTY;
    this.asked = [];
    this.pending = null;
    this.thread().replaceChildren();
    need(this.root, '[data-chat]').hidden = true;
    need(this.root, '[data-home]').hidden = false;
    need<HTMLTextAreaElement>(this.root, '[data-home] textarea').focus();
  }

  /** The assistant works for a moment, then its message comes in. */
  private async say(html: string, work: Work): Promise<HTMLElement> {
    const thread = this.thread();

    await this.reveal.think(thinkingLines(this.context, this.criteria, work));
    thread.insertAdjacentHTML('beforeend', html);

    const bubble = thread.lastElementChild as HTMLElement;

    this.follow(bubble);
    await this.reveal.show(bubble);

    return bubble;
  }

  /** Only the conversation scrolls: the page stays where it is. */
  private follow(element: HTMLElement): void {
    const scroller = need(this.root, '[data-scroll]');

    scroller.scrollTo({ top: element.offsetTop - 16, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  private thread(): HTMLElement {
    return need(this.root, '[data-thread]');
  }

  private now(): string {
    return clockLabel(this.context.locale, new Date());
  }
}
