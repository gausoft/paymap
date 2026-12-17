import { pageData } from '../../contribute/dom';
import { assistantStrings } from '../../i18n/assistant';
import { findServices } from '../engine';
import type { ModelReading } from '../model-types';
import type { AssistantPayload } from '../payload-types';
import { isSettled, nextQuestion } from '../questions';
import type { AssistantPath, Criteria, QuestionId } from '../types';
import { answered, merged } from './chat-criteria';
import type { Locale } from '../../i18n/locales';
import { writtenIn } from '../language';
import { bindChat } from './chat-events';
import { ChatLanguage } from './chat-language';
import { ChatHistory } from './chat-history';
import { ChatScreen } from './chat-screen';
import type { Pending, RenderContext } from './chat-types';
import { browserStorage } from './browser-storage';
import { ConversationStore } from './conversation-store';
import { clockLabel, listLabel } from './format';
import type { Turn } from './history-types';
import { chosenOptions, pickOption, sendSoon } from './option-toggle';
import { optionsFor } from './options';
import { inCountry } from './in-country';
import { closeQuestion } from './pending-question';
import { playTurn, type Replayable } from './turn-player';
import { SideQuestions } from './side-questions';
import { Understanding } from './understanding';
import { questionView } from './question-view';
import { answerHtml } from './render-answer';
import { askHtml, botHtml, foundHtml, meHtml } from './render-ask';
import { Reveal } from './reveal';
import { thinkingLines, type Work } from './thinking-lines';

const EMPTY: Criteria = { country: null, methods: [], amount: null, wanted: [] };

/** Questions whose answer belongs to one country: asked again when the country changes. */
const BY_COUNTRY: readonly QuestionId[] = ['country', 'methods', 'amount'];

/** The assistant of one page: a first message, then one question at a time, ending on the services that fit. */
export class AssistantChat {
  private readonly context: RenderContext;
  private readonly path: AssistantPath = 'seller';
  private criteria: Criteria = EMPTY;
  private asked: QuestionId[] = [];
  private pending: Pending | null = null;
  private readonly reveal: Reveal;
  private readonly history: ChatHistory;
  private readonly screen: ChatScreen;
  private readonly understanding: Understanding;
  private readonly side: SideQuestions;
  private readonly language: ChatLanguage;
  /** An answer was given: what follows only refines it. */
  private done = false;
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

    this.understanding = new Understanding(root, this.context, this.reveal);
    this.side = new SideQuestions(this.context);
    this.language = new ChatLanguage(this.context, root);
    bindChat(root, {
      isBusy: () => this.busy,
      send: (text) => this.run(() => this.send(text)),
      toggle: (option) => pickOption(option, this.pending, this.context.t.confirm) && sendSoon(option, () => this.busy || this.run(() => this.confirm())),
      confirm: () => this.run(() => this.confirm()),
      skip: () => this.run(() => this.skip()),
      reset: () => this.reset(),
      open: (id) => this.run(() => this.replay(id)),
      forget: (id) => this.history.remove(id) && this.reset(),
      toggleHistory: () => this.history.show(!this.history.shown()),
      listOthers: (open) => this.history.browseOthers(open),
    });
    const left = this.history.resumable();
    if (left !== null) this.run(() => this.replay(left).then(() => this.screen.releaseFocus()));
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

    const model = await this.handle(message);

    this.keep({ kind: 'message', text: message, at, ...(model === null ? {} : { model }) }, message);
  }

  /** `kept` is what the model read the first time; `undefined` lets it be asked. Returns what it read. */
  private async handle(message: string, kept?: ModelReading | null): Promise<ModelReading | null> {
    const thread = this.thread();
    const first = thread.childElementCount === 0;

    if (first) this.screen.showChat(message);
    thread.insertAdjacentHTML('beforeend', meHtml(message, this.now(writtenIn(message))));
    await this.language.follow(message);

    const { reading, model } = await this.understanding.of(message, this.criteria.country, kept, this.pending !== null);
    const free = this.side.answer(reading, model, this.criteria);

    // A side question: answered, and the question waiting stays where it is.
    if (free !== null) {
      await this.say(botHtml(free, this.now()), 'reply');
      this.screen.focusInput();

      return model;
    }

    const before = this.criteria;
    const waiting = this.pending !== null;

    this.criteria = merged(before, reading);
    if (this.criteria.country !== before.country) this.asked = this.asked.filter((id) => !BY_COUNTRY.includes(id));
    if (this.pending !== null) {
      // A typed message may answer the question waiting: it is then done, otherwise asked again.
      const settled = isSettled(this.pending.question, this.criteria);

      closeQuestion(this.context, this.pending, settled);
      if (settled) this.asked.push(this.pending.question);
      this.pending = null;
    }

    const learnt = JSON.stringify(this.criteria) !== JSON.stringify(before);

    // Nothing new after the answer: say so, without showing the same answer again.
    if (!learnt && !waiting && this.done) {
      await this.say(botHtml(`<p>${this.context.t.nothingNew}</p>`, this.now(), ''), 'message');
      this.screen.focusInput();

      return model;
    }

    // What was understood is not repeated: the next question follows at once.
    const intro = learnt ? '' : `<p>${this.context.t.notRead}</p>`;

    await this.advance(intro, 'message');

    return model;
  }

  /** Asks the next question, or answers when none is left. */
  private async advance(intro: string, work: Work): Promise<void> {
    const question = nextQuestion(this.path, this.criteria, this.asked);

    if (question === null) {
      await this.answer();

      return;
    }

    const view = questionView(this.context, this.path, { criteria: this.criteria, asked: this.asked, question });
    const bubble = await this.say(botHtml(intro, this.now(), askHtml(this.context, view)), work);

    this.pending = { question, bubble, last: view.last };
    bubble.querySelector<HTMLElement>('.opt')?.focus({ preventScroll: true });
  }

  private async confirm(): Promise<void> {
    const chosen = chosenOptions(this.pending?.bubble);
    const question = this.pending?.question;
    const at = Date.now();

    if (question === undefined || chosen.length === 0) return;

    const values = chosen.map((option) => option.value);
    await this.choose(values, chosen.map((option) => option.label));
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

  private skipLabel = (): string => (this.pending?.last === true ? this.context.t.showAnyway : this.context.t.skip);

  /** Rebuilds a kept conversation from what the visitor did, with the sheets of the day. */
  private async replay(id: string): Promise<void> {
    const conversation = this.history.isOpen(id) ? undefined : this.history.select(id);

    this.history.show(false);
    if (conversation === undefined) return;

    this.clear();
    this.replaying = true;
    this.reveal.instant = true;

    try {
      for (const turn of conversation.turns) {
        this.clock = turn.at;
        await playTurn(turn, this.replayable());
      }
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

  private replayable(): Replayable {
    return {
      message: (text, model) => this.handle(text, model),
      waiting: () => this.pending?.question ?? null,
      offered: (question) => optionsFor(this.context, question, this.criteria),
      skipped: () => this.finish(this.skipLabel()),
      chosen: (options) => this.choose(options.map((option) => option.value), options.map((option) => option.label)),
    };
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

    await this.advance(found ? foundHtml(this.context, findServices(this.context.payload.services, this.criteria), inCountry(this.context.locale, country.code, country.name)) : '', found ? 'search' : 'reply');
  }

  private async answer(): Promise<void> {
    const findings = findServices(this.context.payload.services, this.criteria);
    const { inner, block } = answerHtml(this.context, this.criteria, findings);

    this.done = true;
    await this.say(botHtml(inner, this.now(), block), 'answer');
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
    this.done = false;
    this.side.reset();
    this.language.reset();
    this.thread().replaceChildren();
  }

  /** The assistant works for a moment, then its message comes in. */
  private say(html: string, work: Work): Promise<HTMLElement> {
    return this.reveal.post(html, thinkingLines(this.context, this.criteria, work));
  }

  private thread = (): HTMLElement => this.screen.thread();
  private now = (locale?: Locale | null): string => clockLabel(locale ?? this.context.locale, new Date(this.clock ?? Date.now()));
}
