import { pageData } from '../../contribute/dom';
import { assistantStrings } from '../../i18n/assistant';
import { findServices } from '../engine';
import type { AssistantPayload } from '../payload-types';
import { isSettled, nextQuestion } from '../questions';
import { readMessage } from '../read-message';
import type { AssistantPath, Criteria, QuestionId } from '../types';
import { answered, merged } from './chat-criteria';
import { bindChat } from './chat-events';
import { ChatHistory } from './chat-history';
import { ChatScreen } from './chat-screen';
import type { Pending, RenderContext } from './chat-types';
import { browserStorage } from './browser-storage';
import { ConversationStore } from './conversation-store';
import { clockLabel, listLabel } from './format';
import type { Turn } from './history-types';
import { toggleOption } from './option-toggle';
import { optionsFor } from './options';
import { closeQuestion } from './pending-question';
import { questionView } from './question-view';
import { answerHtml } from './render-answer';
import { askHtml, botHtml, foundHtml, gotHtml, meHtml } from './render-ask';
import { Reveal } from './reveal';
import { thinkingLines, type Work } from './thinking-lines';

const EMPTY: Criteria = { country: null, methods: [], amount: null, wanted: [] };

/** Questions whose answer belongs to one country: asked again when the country changes. */
const BY_COUNTRY: readonly QuestionId[] = ['country', 'methods', 'amount'];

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
  private readonly history: ChatHistory;
  private readonly screen: ChatScreen;
  /** While the assistant works, new messages and clicks wait: one turn at a time. */
  private busy = false;
  /** While a kept conversation is rebuilt: its steps are not kept again, and keep their own time. */
  private replaying = false;
  private clock: number | null = null;

  constructor(root: HTMLElement) {
    const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';

    this.context = { t: assistantStrings(locale), payload: pageData<AssistantPayload>(root, '[data-assistant-data]'), locale };
    this.screen = new ChatScreen(root);
    this.reveal = new Reveal(this.screen.thread(), this.screen.scroller());
    this.history = new ChatHistory(root, this.context.t, new ConversationStore(browserStorage()));
    this.history.render();
    bindChat(root, {
      isBusy: () => this.busy,
      send: (text) => this.run(() => this.send(text)),
      toggle: (option) => toggleOption(option, this.pending?.bubble.querySelector('[data-action="confirm"]') ?? null, this.pending?.last === true ? null : this.context.t.confirm),
      confirm: () => this.run(() => this.confirm()),
      skip: () => this.run(() => this.skip()),
      reset: () => this.reset(),
      open: (id) => this.run(() => this.replay(id)),
      forget: (id) => this.history.remove(id) && this.reset(),
      toggleHistory: () => this.history.show(!this.history.shown()),
    });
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
    this.screen.setBusy(busy);
  }

  /** A step is kept once it has run: one that fails is never saved, so a conversation always replays. */
  private async send(text: string): Promise<void> {
    const message = text.trim();
    const at = Date.now();

    if (message === '') return;

    await this.handle(message);
    this.keep({ kind: 'message', text: message, at }, message);
  }

  private async handle(message: string): Promise<void> {
    const thread = this.thread();
    const first = thread.childElementCount === 0;

    if (first) this.screen.showChat(message);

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
      this.screen.focusInput();

      return;
    }

    const intro = learnt ? (first ? `<p>${this.context.t.noted}</p>${gotHtml(this.context, this.criteria)}` : '') : `<p>${this.context.t.notRead}</p>`;

    await this.advance(intro, 'message');
  }

  /** A typed message may answer the question waiting: it is then done, otherwise asked again. */
  private settlePending(): void {
    const pending = this.pending;

    if (pending === null) return;

    const settled = isSettled(pending.question, this.criteria);

    closeQuestion(this.context, pending, settled);
    if (settled) this.asked.push(pending.question);
    this.pending = null;
  }

  /** Asks the next question, or answers when none is left. */
  private async advance(intro: string, work: Work): Promise<void> {
    const question = nextQuestion(this.path, this.criteria, this.asked);

    if (question === null) {
      await this.answer();

      return;
    }

    const view = questionView(this.context, this.path, { criteria: this.criteria, asked: this.asked, question });
    const { index } = view;
    const last = view.index === view.total;
    const bubble = await this.say(botHtml(intro, this.now(), askHtml(this.context, view)), work);

    this.pending = { question, bubble, index, last };
    bubble.querySelector<HTMLElement>('.opt')?.focus({ preventScroll: true });
  }

  private async confirm(): Promise<void> {
    const chosen = [...(this.pending?.bubble.querySelectorAll<HTMLElement>('.opt[aria-pressed="true"]') ?? [])];
    const values = chosen.map((option) => option.dataset['value'] ?? '');
    const labels = chosen.map((option) => option.dataset['label'] ?? '');

    const question = this.pending?.question;
    const at = Date.now();

    if (question === undefined || values.length === 0) return;

    await this.choose(values, labels);
    this.keep({ kind: 'choice', question, values, at });
  }

  private async choose(values: readonly string[], labels: readonly string[]): Promise<void> {
    if (this.pending === null) return;

    this.criteria = answered(this.criteria, this.pending.question, [...values], this.context.payload);
    await this.finish(listLabel(this.context.payload.numbers, [...labels]));
  }

  private async skip(): Promise<void> {
    const question = this.pending?.question;
    const at = Date.now();

    if (question === undefined) return;

    await this.finish(this.skipLabel());
    this.keep({ kind: 'skip', question, at });
  }

  private skipLabel(): string {
    return this.pending?.last === true ? this.context.t.showAnyway : this.context.t.skip;
  }

  /** Rebuilds a kept conversation from what the visitor did, with the sheets of the day. */
  private async replay(id: string): Promise<void> {
    const conversation = this.history.isOpen(id) ? undefined : this.history.select(id);

    this.history.show(false);
    if (conversation === undefined) return;

    this.clear();
    this.replaying = true;
    this.reveal.instant = true;

    try {
      for (const turn of conversation.turns) await this.play(turn);
    } catch (error: unknown) {
      // Half rebuilt, the screen would no longer match what is kept: back to the home screen.
      this.reset();
      throw error;
    } finally {
      this.replaying = false;
      this.reveal.instant = false;
      this.clock = null;
    }
  }

  /** A choice or a skip replays only on its own question, with the choices still offered today. */
  private async play(turn: Turn): Promise<void> {
    this.clock = turn.at;

    if (turn.kind === 'message') return this.handle(turn.text);
    if (this.pending?.question !== turn.question) return;
    if (turn.kind === 'skip') return this.finish(this.skipLabel());

    const still = optionsFor(this.context, turn.question, this.criteria).filter((option) => turn.values.includes(option.value));

    if (still.length > 0) await this.choose(still.map((option) => option.value), still.map((option) => option.label));
  }

  private keep(turn: Turn, title = ''): void {
    if (!this.replaying) this.history.record(turn, title);
  }

  /** The question becomes a line, the visitor's answer a message, then the next step. */
  private async finish(reply: string): Promise<void> {
    const pending = this.pending;

    if (pending === null) return;

    closeQuestion(this.context, pending, true);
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
    this.screen.focusInput();
  }

  private reset(): void {
    this.clear();
    this.history.close();
    this.history.show(false);
    this.screen.showHome();
  }

  private clear(): void {
    this.criteria = EMPTY;
    this.asked = [];
    this.pending = null;
    this.thread().replaceChildren();
  }

  /** The assistant works for a moment, then its message comes in. */
  private async say(html: string, work: Work): Promise<HTMLElement> {
    const thread = this.thread();

    await this.reveal.think(thinkingLines(this.context, this.criteria, work));
    thread.insertAdjacentHTML('beforeend', html);

    const bubble = thread.lastElementChild as HTMLElement;

    this.reveal.follow(bubble);
    await this.reveal.show(bubble);

    return bubble;
  }

  private thread(): HTMLElement {
    return this.screen.thread();
  }

  private now(): string {
    return clockLabel(this.context.locale, new Date(this.clock ?? Date.now()));
  }
}
