import type { AssistantStrings } from '../../i18n/assistant-types';
import type { Locale } from '../../i18n/locales';
import type { AssistantPayload } from '../payload-types';
import type { QuestionId } from '../types';

/** The question waiting for an answer, and the bubble it sits in. */
export interface Pending {
  readonly question: QuestionId;
  readonly bubble: HTMLElement;
  readonly last: boolean;
}

/** What every piece of the chat is drawn with. */
export interface RenderContext {
  readonly t: AssistantStrings;
  readonly payload: AssistantPayload;
  readonly locale: Locale;
}

/** One choice of a question: a country, a payment method, an amount, a yes or a no. */
export interface ChoiceOption {
  /** Read back when the question is answered: `CI`, `mobile_money.orange-money`, `10000`, `yes`. */
  readonly value: string;
  readonly label: string;
  /** Markup of the round icon, empty for none. */
  readonly icon: string;
}

/** A question as drawn in a bubble. */
export interface AskView {
  readonly question: QuestionId;
  readonly options: readonly ChoiceOption[];
  /** Several choices (payment methods), or one. */
  readonly multiple: boolean;
  /** Nothing is asked after it: its buttons show the answer. */
  readonly last: boolean;
  readonly confirm: string;
  /** Empty when the question cannot be skipped: the country decides who is listed. */
  readonly skip: string;
}

/** What the visitor can do on the page, as the chat answers it. */
export interface ChatActions {
  /** While the assistant works, everything waits. */
  isBusy(): boolean;
  send(text: string): void;
  toggle(option: HTMLButtonElement): void;
  confirm(): void;
  skip(): void;
  reset(): void;
  open(id: string): void;
  forget(id: string): void;
  toggleHistory(): void;
  listOthers(open: boolean): void;
}
