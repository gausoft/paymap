import { quoteFee } from '../lib/fee-quote';
import { answersWish, bestMatches, methodKey } from '../lib/offer-match';
import type { MethodChoice, OfferWish } from '../lib/offer-types';
import type { Answer, AssistantService, Criteria, Findings, MethodQuote, Placement } from './types';

/** Country and payment methods are met by every service listed: they decide who is in. */
const DECIDING = 2;

const UNKNOWN: Answer = 'unknown';

/**
 * The services for a visitor's conditions, in three groups. Country and methods decide who is in,
 * and so does `individuals`: a visitor without a company never sees a service whose sheet says it
 * requires one. When none of the remaining services takes every method, those taking the most stay,
 * `methodsMet` says how many, and each one lacking a method is partial. The other conditions only
 * rank, and an unknown answer moves a service to `toConfirm`, never out of the answer.
 */
export function findServices(services: readonly AssistantService[], criteria: Criteria): Findings {
  if (criteria.country === null) return emptyFindings(criteria);

  const wishes = wishesOf(criteria.country, criteria);
  const items = services.map((service) => ({ service, offers: service.offers, individuals: true }));
  const open = items.filter(({ service }) => !refuses(service, criteria));
  const refused = items.filter(({ service }) => refuses(service, criteria));
  const { matches, answered } = bestMatches(open, wishes, 'company');
  const methodsMet = criteria.methods.length === 0 ? 0 : answered;
  const placements = matches.map(({ service }) => place(service, criteria)).sort(byRank);

  return {
    candidates: matches.length,
    methodsAsked: criteria.methods.length,
    methodsMet,
    companiesOnly: leftOutOf(refused, wishes, answered),
    all: placements.filter((row) => groupOf(row) === 'all'),
    toConfirm: placements.filter((row) => groupOf(row) === 'toConfirm'),
    partial: placements.filter((row) => groupOf(row) === 'partial'),
  };
}

/**
 * Refused services that would have been listed at the method level the visitor's answer keeps.
 * When nothing is left at that level, the level is the refused services' own, as it would be alone.
 */
function leftOutOf(
  refused: ReadonlyArray<{ readonly offers: readonly string[]; readonly individuals: boolean }>,
  wishes: readonly OfferWish[],
  answered: number,
): number {
  if (answered === 0 && wishes.length > 0) return bestMatches(refused, wishes, 'company').matches.length;

  return refused.filter((item) => wishes.filter((wish) => answersWish(item.offers, wish)).length >= answered).length;
}

function emptyFindings(criteria: Criteria): Findings {
  return { candidates: 0, methodsAsked: criteria.methods.length, methodsMet: 0, companiesOnly: 0, all: [], toConfirm: [], partial: [] };
}

function wishesOf(country: string, criteria: Criteria): OfferWish[] {
  if (criteria.methods.length === 0) return [{ country, method: null }];

  return criteria.methods.map((method) => ({ country, method }));
}

/** A visitor without a company never sees a service whose sheet says it needs one. An unknown stays. */
function refuses(service: AssistantService, criteria: Criteria): boolean {
  if (!criteria.wanted.includes('individuals')) return false;

  return service.answers[criteria.country ?? '']?.individuals === 'no';
}

function place(service: AssistantService, criteria: Criteria): Placement {
  const here = service.answers[criteria.country ?? ''];
  const answers = criteria.wanted.map((id) => ({ id, answer: here?.[id] ?? UNKNOWN }));
  const missing = missingMethods(service, criteria);
  const met = (missing.length === 0 ? DECIDING : DECIDING - 1) + answers.filter(({ answer }) => answer === 'yes').length;

  return { service, met, total: DECIDING + answers.length, answers, missing, quotes: quotesOf(service, criteria) };
}

function missingMethods(service: AssistantService, criteria: Criteria): MethodChoice[] {
  return criteria.methods.filter((method) => !service.offers.includes(`${criteria.country ?? ''}:${methodKey(method)}`));
}

function quotesOf(service: AssistantService, criteria: Criteria): MethodQuote[] {
  const { country, amount } = criteria;

  if (country === null || amount === null) return [];

  return criteria.methods.map((method) => ({ method, quote: quoteFee(service.fees, country, method, amount) }));
}

/** Most conditions met first, then the lowest known fee, then the name. */
function byRank(a: Placement, b: Placement): number {
  return b.met - a.met || compareFees(lowestFee(a), lowestFee(b)) || a.service.name.localeCompare(b.service.name, 'en');
}

/** An unknown fee comes after every known one. */
function compareFees(a: number, b: number): number {
  if (a === b) return 0;

  return a < b ? -1 : 1;
}

function lowestFee(placement: Placement): number {
  const fees = placement.quotes.flatMap(({ quote }) => (quote === null ? [] : [quote.fee]));

  return fees.length === 0 ? Number.POSITIVE_INFINITY : Math.min(...fees);
}

function groupOf(placement: Placement): 'all' | 'toConfirm' | 'partial' {
  const answers = placement.answers.map(({ answer }) => answer);

  if (placement.missing.length > 0) return 'partial';
  if (answers.some((answer) => answer === 'no' || answer === 'partial')) return 'partial';

  return answers.includes('unknown') ? 'toConfirm' : 'all';
}
