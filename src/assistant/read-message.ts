import type { Money } from '../lib/fee-quote-types';
import { methodKey } from '../lib/offer-match';
import type { MethodChoice, MethodKind } from '../lib/offer-types';
import { METHOD_KINDS } from '../schema/constants';
import { compact, parseQuery } from '../search/parse-query';
import type { QueryPart, SearchEntity } from '../search/types';
import { CONDITIONS } from './conditions';
import { withDigits } from './number-words';
import type { MessageReading, ReadingReference } from './read-types';
import type { ConditionId } from './types';

/**
 * A number, then maybe "k" or "mille", then maybe a currency: "10 000 F", "25k", "1,5k", "5000 FCFA".
 * Thousands may be grouped with a space, a dot or a comma. A foreign currency is read so it can be refused.
 */
const AMOUNT = /(?<![\d.,])(\d{1,3}(?:[   .,]\d{3})+|\d+(?:[.,]\d+)?)\s*(k|mille)?\s*(fcfa|cfa|xof|xaf|francs?|f|usd|eur|euros?|dollars?|\$|€)?(?![\p{L}\d])/giu;

/** Digits grouped by thousands: "10 000", "15.000", "10,000". */
const GROUPED = /^\d{1,3}(?:[   .,]\d{3})+$/u;

const SEPARATORS = /[   .,]/gu;

const LOCAL_WORDS: ReadonlySet<string> = new Set(['fcfa', 'cfa', 'francs', 'franc', 'f']);

const CURRENCY_WORDS: Readonly<Record<string, string>> = { xof: 'XOF', xaf: 'XAF' };

const FOREIGN_SIGNS: ReadonlySet<string> = new Set(['$', '€']);

/**
 * Ways of pointing at the customers: "aux particuliers", "pour les étudiants", "cible les
 * particuliers", "destiné aux étudiants", "to sole traders", "with individuals".
 */
const POINTING_AT_CUSTOMERS = String.raw`(?:aux|au|à(?:\s+(?:des|un|une))?|de|des|du|d[’']|les|pour|avec|auprès(?:\s+(?:de|des|d[’']))?|chez|vers|destiné(?:e)?s?(?:\s+(?:aux?|à(?:\s+(?:des|un|une))?|pour))?|adressé(?:e)?s?(?:\s+(?:aux?|à(?:\s+(?:des|un|une))?|pour))?|cibl(?:e|er|ent|ez)|vis(?:e|er|ent)|s[’']adress(?:e|ent)|to|for|with|among|towards?|target(?:s|ed|ing)?|aimed\s+at)`;

/** Articles that may sit between the way of pointing and the customers. */
const CUSTOMER_ARTICLE = String.raw`(?:(?:les|des|le|la|un|une|ses|ces|mes|nos|the|some|its|my|our)\s+|l[’'])?`;

/** Customers named as individuals or students. Words unmatched here stay for the condition reader. */
const CUSTOMER_NOUNS = String.raw`(?:particuli(?:er|èr)e?s?|étudiant(?:e)?s?|indépendant(?:e)?s?|freelances?|(?:auto|micro)-entrepreneurs?|individuals?|students?|freelancers?|independents?|sole\s+(?:traders?|proprietors?)|self[-\s]employed)`;

/** Customers someone sells to, or whose students or clients are named as their own. */
const SOLD_TO_INDIVIDUALS = new RegExp(
  String.raw`(?<![\p{L}])(?:${POINTING_AT_CUSTOMERS}\s*${CUSTOMER_ARTICLE}|(?:mes|nos|ses|ces|my|our|their|these)\s+|(?:mes\s+|nos\s+|ses\s+|my\s+|our\s+)?(?:clients?|customers?)\s+(?:sont|est|are)\s*${CUSTOMER_ARTICLE})${CUSTOMER_NOUNS}(?![\p{L}])`,
  'giu',
);

/** Words found in many payment names: alone, they name none of them ("pay with Orange Money"). */
const GENERIC_WORDS: ReadonlySet<string> = new Set(['pay', 'money', 'cash', 'mobile']);

/**
 * What a free message states: a country (or a city of it), payment methods, an amount and wanted
 * conditions such as "sans entreprise". Reads with the site search, so a typo or a city works the
 * same. Nothing is guessed beyond the words: what is missing becomes a question. `knownCountry`, from
 * earlier in the conversation, gives the currency of an amount written alone ("10 000 F").
 */
export function readMessage(text: string, reference: ReadingReference, knownCountry: string | null = null): MessageReading {
  const query = parseQuery(text, reference.entities);
  const named = entitiesOf(query.parts);
  const country = named.find((entity) => entity.kind === 'country')?.id.slice('country:'.length) ?? null;

  return {
    country,
    methods: methodsOf(query.parts, country ?? knownCountry, reference),
    amount: amountOf(text, country ?? knownCountry, reference),
    wanted: wantedOf(namedIn(withoutCustomersAsIndividuals(text), reference)),
  };
}

/** Drops the phrases that name the customers: "je vends aux particuliers" says nothing about a company. */
export function withoutCustomersAsIndividuals(text: string): string {
  return text.replace(SOLD_TO_INDIVIDUALS, ' ');
}

function namedIn(text: string, reference: ReadingReference): readonly SearchEntity[] {
  return entitiesOf(parseQuery(text, reference.entities).parts);
}

function entitiesOf(parts: readonly QueryPart[]): SearchEntity[] {
  return parts.flatMap((part) => part.entities);
}

function methodsOf(parts: readonly QueryPart[], country: string | null, reference: ReadingReference): MethodChoice[] {
  const methods = new Map<string, MethodChoice>();

  for (const method of parts.flatMap((part) => namedBy(part, country, reference)).flatMap((entity) => methodOf(entity, reference))) {
    if (!methods.has(methodKey(method))) methods.set(methodKey(method), method);
  }

  // "mobile money, Orange Money" asks for one thing: the brand already names its kind.
  const all = [...methods.values()];

  return all.filter((method) => method.brand !== undefined || !all.some((other) => other.kind === method.kind && other.brand !== undefined));
}

/**
 * What one stretch of the message names. When it could be several brands, those of the country
 * remain, then the one that took this name over ("Free Money" is now Mixx), then the exact spelling.
 */
function namedBy(part: QueryPart, country: string | null, reference: ReadingReference): readonly SearchEntity[] {
  if (GENERIC_WORDS.has(part.text.toLowerCase())) return [];

  const brands = part.entities.filter((entity) => entity.kind === 'brand');

  if (brands.length < 2) return part.entities;

  const local = brands.filter((entity) => country !== null && reference.brandCountries[entity.id.slice('brand:'.length)]?.includes(country) === true);
  const kept = narrowed(local.length > 0 ? local : brands, compact(part.text), reference);

  return [...part.entities.filter((entity) => entity.kind !== 'brand'), ...kept];
}

/** A former name gives way to its new brand only where that brand is found wherever the exact one is. */
function narrowed(brands: readonly SearchEntity[], written: string, reference: ReadingReference): readonly SearchEntity[] {
  const countriesOf = (entity: SearchEntity): readonly string[] => reference.brandCountries[entity.id.slice('brand:'.length)] ?? [];
  const exact = brands.filter((entity) => compact(entity.label) === written);
  const renamed = brands.filter((entity) => entity.aliases?.some((alias) => compact(alias) === written) === true);
  const successors = renamed.filter((entity) => exact.flatMap(countriesOf).every((country) => countriesOf(entity).includes(country)));

  if (successors.length > 0) return successors;

  return exact.length > 0 ? exact : brands;
}

function methodOf(entity: SearchEntity, reference: ReadingReference): MethodChoice[] {
  const [kind, key] = entity.id.split(':');

  if (kind === 'brand' && key !== undefined) {
    const brandKind = reference.brandKinds[key];

    return brandKind === undefined ? [] : [{ kind: brandKind, brand: key }];
  }

  const methodKind = METHOD_KINDS.find((value): value is MethodKind => value === key);

  return kind === 'method' && methodKind !== undefined ? [{ kind: methodKind }] : [];
}

function wantedOf(named: readonly SearchEntity[]): ConditionId[] {
  const features = named.filter((entity) => entity.kind === 'feature').map((entity) => entity.id.slice('feature:'.length));

  return CONDITIONS.filter((condition) => condition.features.some((feature) => features.includes(feature))).map((condition) => condition.id);
}

/**
 * The first amount written with a unit ("10 000 F", "25k", "dix mille francs"), in the currency named or else the
 * country's. A bare number counts only when it is the whole message, as an answer to the amount
 * question: in a sentence it is more often a year, a phone number or a count. An amount in a
 * foreign currency is not converted, so it is not read.
 */
function amountOf(message: string, country: string | null, reference: ReadingReference): Money | null {
  const text = withDigits(message);

  for (const match of text.matchAll(AMOUNT)) {
    const [whole, digits = '', thousands, unit] = match;
    const word = unit?.toLowerCase();
    const foreign = (word !== undefined && !LOCAL_WORDS.has(word) && CURRENCY_WORDS[word] === undefined) || FOREIGN_SIGNS.has(text[(match.index ?? 0) - 1] ?? '');
    const alone = whole.trim() === text.trim();
    const currency = (word === undefined ? undefined : CURRENCY_WORDS[word]) ?? (country === null ? undefined : reference.currencies[country]);
    const value = Math.round(numberOf(digits) * (thousands === undefined ? 1 : 1000));

    if (foreign || currency === undefined || !(value > 0)) continue;
    if (word === undefined && thousands === undefined && !alone) continue;

    return { amount: value, currency };
  }

  return null;
}

function numberOf(digits: string): number {
  if (GROUPED.test(digits)) return Number(digits.replace(SEPARATORS, ''));

  return Number(digits.replace(',', '.'));
}
