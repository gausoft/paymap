import { isOneEditAway } from '../lib/glossary-search';
import { phrase, tokens, type Token } from './text';
import type { ParsedQuery, QueryPart, SearchEntity } from './types';
import { IGNORED_WORDS, NEGATIONS } from './vocabulary';

/** Longest phrase read at once, in words. */
const MAX_WORDS = 5;

/** Shortest word completed while it is being typed, or read with spaces moved. */
const MIN_PREFIX = 3;

/** Shortest word a typo is accepted in. */
const MIN_TYPO = 5;

/** Kinds that carry a proper name: any word of it can stand for the whole. */
const NAMES: ReadonlySet<SearchEntity['kind']> = new Set(['provider', 'brand', 'country']);

/** Whether a text names an entity, by one of its phrases. */
type Match = (text: string, phraseOfEntity: string) => boolean;

interface Found {
  readonly part: QueryPart;
  readonly length: number;
}

/**
 * Cuts a query into what it names. Reads the longest phrase first, in the order written; each
 * phrase is taken as spelt, then run together, then as a beginning, then with one typo.
 */
export function parseQuery(text: string, entities: readonly SearchEntity[]): ParsedQuery {
  const words = tokens(text);
  const parts: QueryPart[] = [];
  const negated: QueryPart[] = [];
  const ignored: string[] = [];
  let negating = false;

  for (let i = 0; i < words.length; ) {
    const found = partAt(words, i, entities);

    if (found !== null) {
      (negating ? negated : parts).push(found.part);
      negating = false;
      i += found.length;
      continue;
    }

    const token = words[i];
    i += 1;
    if (token === undefined) continue;

    if (NEGATIONS.has(token.plain)) negating = true;
    else if (!isSmall(token)) {
      negating = false;
      if (!ignored.includes(token.raw)) ignored.push(token.raw);
    }
  }

  return { parts, negated, ignored };
}

function partAt(words: readonly Token[], from: number, entities: readonly SearchEntity[]): Found | null {
  return typedName(words, from, entities) ?? longest(words, from, entities, exactly) ?? beginning(words, from, entities) ?? longest(words, from, entities, nearly, true);
}

/**
 * The last word of a query, when it is the start of a name: "mon" is typed towards Monniz, "fee" towards
 * FeexPay, "flutter" towards Flutterwave, though each is also a small word, a negation, a section or a
 * feature. A small word or a negation counts only when it stands alone, so "pas de sandbox" stays a sentence.
 */
function typedName(words: readonly Token[], from: number, entities: readonly SearchEntity[]): Found | null {
  const token = words[from];

  if (token === undefined || from !== words.length - 1 || token.word.length < MIN_PREFIX) return null;
  if (words.length > 1 && (isSmall(token) || NEGATIONS.has(token.plain) || isKeyword(token, entities))) return null;

  const names = entities.filter((entity) => NAMES.has(entity.kind));
  const whole = names.some((entity) => entity.words.some((phraseOfEntity) => phraseOfEntity.split(' ').includes(token.plain)));
  const started = names.filter((entity) => entity.words.some((phraseOfEntity) => phraseOfEntity.split(' ').some((word) => word.startsWith(token.plain))));

  return whole || started.length === 0 ? null : { part: partOf([token], started, false), length: 1 };
}

/** The longest run of words that satisfies a match. */
function longest(words: readonly Token[], from: number, entities: readonly SearchEntity[], match: Match, guessed = false): Found | null {
  for (let length = Math.min(MAX_WORDS, words.length - from); length > 0; length -= 1) {
    const run = words.slice(from, from + length);

    // A run of small words such as "en" or "de" names nothing, unless it is a code in capitals.
    if (run.every((token) => isSmall(token) || NEGATIONS.has(token.plain)) && !isCode(words, from)) continue;

    const text = textOf(run);
    const found = entities.filter((entity) => entity.words.some((phraseOfEntity) => match(text, phraseOfEntity)) && !isUnclearCode(entity, run, words));

    if (found.length > 0) return { part: partOf(run, found, guessed), length };
  }

  return null;
}

/** Spelt the same, spaces aside: "kkia pay" is Kkiapay and "notchpay" is Notch Pay. */
function exactly(text: string, phraseOfEntity: string): boolean {
  return text === phraseOfEntity || (text.length >= MIN_PREFIX && compact(text) === compact(phraseOfEntity));
}

/** What is being typed: a word of a name ("burkina", "flutterwav"), or the start of a phrase at the end of the query ("envoi en ma"). */
function beginning(words: readonly Token[], from: number, entities: readonly SearchEntity[]): Found | null {
  const token = words[from];

  if (token === undefined || token.word.length < MIN_PREFIX || isSmall(token) || NEGATIONS.has(token.plain)) return null;

  const named = entities.filter((entity) => NAMES.has(entity.kind) && entity.words.some((phraseOfEntity) => phraseOfEntity.split(' ').some((word) => word.startsWith(token.word))));
  if (named.length > 0) return { part: partOf([token], named, false), length: 1 };

  const rest = words.slice(from);
  const text = textOf(rest);
  const started = entities.filter((entity) => entity.words.some((phraseOfEntity) => phraseOfEntity.startsWith(text)));

  return started.length === 0 ? null : { part: partOf(rest, started, false), length: rest.length };
}

/** Whether a word of the query is, as written, a whole word of a section, feature, method or the like. */
function isKeyword(token: Token, entities: readonly SearchEntity[]): boolean {
  return entities.some((entity) => !NAMES.has(entity.kind) && entity.words.some((phraseOfEntity) => phraseOfEntity.split(' ').includes(token.word)));
}

function nearly(text: string, phraseOfEntity: string): boolean {
  const a = compact(text);
  const b = compact(phraseOfEntity);

  return a.length >= MIN_TYPO && b.length >= MIN_TYPO && isOneEditAway(a, b);
}

/** "ne" in a sentence is not Niger: a country code counts in capitals, or alone. */
function isUnclearCode(entity: SearchEntity, run: readonly Token[], words: readonly Token[]): boolean {
  const [token] = run;
  if (entity.kind !== 'country' || run.length > 1 || token === undefined || token.raw.length !== 2) return false;

  return words.length > 1 && token.raw !== token.raw.toUpperCase();
}

function isCode(words: readonly Token[], at: number): boolean {
  const raw = words[at]?.raw ?? '';

  return raw.length === 2 && (raw === raw.toUpperCase() || words.length === 1);
}

function isSmall({ plain, word }: Token): boolean {
  return IGNORED_WORDS.has(plain) || IGNORED_WORDS.has(word);
}

function partOf(run: readonly Token[], entities: readonly SearchEntity[], guessed: boolean): QueryPart {
  return { text: run.map(({ raw }) => raw).join(' '), entities, guessed };
}

function textOf(run: readonly Token[]): string {
  return run.map(({ word }) => word).join(' ');
}

/** A phrase with its spaces closed up, to compare spellings. */
export function compact(text: string): string {
  return phrase(text).replace(/ /g, '');
}
