import type { Money } from '../lib/fee-quote-types';
import { withoutCustomersAsIndividuals } from './read-message';
import type { MethodChoice, MethodKind } from '../lib/offer-types';
import { METHOD_KINDS } from '../schema/constants';
import { MODEL_MAX_TEXT, MODEL_MIN_WORDS } from './constants';
import type { ModelReading } from './model-types';
import type { MessageReading, ReadingReference } from './read-types';

/** Figures, with or without a unit: an amount waiting for its country. */
const AMOUNT_ALONE = /^(?:[\d.,\s\u00a0\u202f]+(?:k|mille|f|fcfa|cfa|xof|xaf|francs?)?\s*)+$/iu;

/** A figure of three digits or more, with or without thousands separators. */
const BARE_AMOUNT = /(?<![\d.,])(?:\d{1,3}(?:[ \u00a0\u202f.,]\d{3})+|\d{3,})(?![\d.,%])/gu;

/**
 * Whether to ask the model: for a sentence, or for a few words in which nothing was recognised
 * ("agrégateur ?"). Never for figures alone nor walls of text. While a question is on screen, a few
 * words answer it ("peu importe") and stay here.
 */
export function needsModel(message: string, read: MessageReading, waiting = false): boolean {
  const text = message.trim();

  // Figures are not words: "10 000 F" is an amount.
  const words = text.split(/[\s’']+/u).filter((word) => /\p{L}/u.test(word));

  const nothing = read.country === null && read.methods.length === 0 && read.amount === null && read.wanted.length === 0;
  const short = !waiting && nothing && words.length > 0 && !AMOUNT_ALONE.test(text);
  const enough = words.length >= MODEL_MIN_WORDS || short;

  return text.length <= MODEL_MAX_TEXT && enough;
}

/**
 * What the words said, completed by the model. The model never replaces what was read, and never
 * adds the no-company condition to a message whose customer phrases were dropped.
 */
export function completed(reading: MessageReading, model: ModelReading, reference: ReadingReference, message = ''): MessageReading {
  const customers = withoutCustomersAsIndividuals(message) !== message;
  const wanted = model.wanted.filter((id) => !(customers && id === 'individuals'));

  return {
    country: reading.country ?? model.country,
    methods: reading.methods.length > 0 ? reading.methods : model.methods.flatMap((id) => choice(id, reference)),
    amount: reading.amount,
    wanted: reading.wanted.length > 0 ? reading.wanted : wanted,
  };
}

function choice(id: string, reference: ReadingReference): MethodChoice[] {
  const kind = METHOD_KINDS.find((entry) => entry === id);
  if (kind !== undefined) return [{ kind }];

  const brandKind: MethodKind | undefined = reference.brandKinds[id];

  return brandKind === undefined ? [] : [{ kind: brandKind, brand: id }];
}

/** A price question often gives its amount bare: "si un client paie 50000". */
export function bareAmount(message: string, country: string | null, reference: ReadingReference): Money | null {
  const figures = message.match(BARE_AMOUNT) ?? [];
  const currency = country === null ? undefined : reference.currencies[country];

  if (figures.length !== 1 || currency === undefined) return null;

  return { amount: Number(figures[0]?.replace(/\D/gu, '')), currency };
}
