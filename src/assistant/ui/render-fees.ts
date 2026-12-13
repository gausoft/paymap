import { formatAmount } from '../../lib/hero-format';
import type { HeroMethod } from '../../lib/hero-types';
import { methodBadgeHtml } from '../../lib/method-badge';
import { methodKey } from '../../lib/offer-match';
import type { MethodChoice } from '../../lib/offer-types';
import type { Quote } from '../../lib/fee-quote-types';
import type { Criteria, Placement } from '../types';
import type { RenderContext } from './chat-types';
import { escapeHtml, listLabel, longDate } from './format';
import { logoHtml, provider } from './render-logo';

const BADGE_SIZE = 16;

/** A fee of one service for one method. */
interface PricedRow {
  readonly placement: Placement;
  readonly quote: Quote;
}

/** The methods that share the same fees on the amount, and those fees. */
interface FeeCard {
  readonly methods: readonly MethodChoice[];
  readonly index: number;
  readonly rows: readonly PricedRow[];
}

/**
 * The fees on the amount, one card per payment method: the customer picks the method, so a
 * service's fee is never folded into a single figure. Methods priced alike share a card.
 */
export function feesHtml(context: RenderContext, criteria: Criteria, placements: readonly Placement[]): string {
  const amount = criteria.amount;

  if (amount === null) return '';

  return cardsOf(criteria, placements)
    .map((card) => cardHtml(context, amount, placements, card))
    .join('');
}

function cardsOf(criteria: Criteria, placements: readonly Placement[]): FeeCard[] {
  const cards: FeeCard[] = [];

  criteria.methods.forEach((method, index) => {
    const rows = pricedRows(placements, index);
    const same = cards.find((card) => signature(card.rows) === signature(rows) && silentNames(placements, card.methods[0], card.index) === silentNames(placements, method, index));

    if (rows.length === 0) return;
    if (same === undefined) cards.push({ methods: [method], index, rows });
    else cards.splice(cards.indexOf(same), 1, { ...same, methods: [...same.methods, method] });
  });

  return cards;
}

function signature(rows: readonly PricedRow[]): string {
  return rows.map(({ placement, quote }) => `${placement.service.slug}:${quote.fee}:${String(quote.vatIncluded)}:${quote.observed}`).join('|');
}

function silentNames(placements: readonly Placement[], method: MethodChoice | undefined, index: number): string {
  if (method === undefined) return '';

  return placements.filter((placement) => takes(placement, method) && quoteAt(placement, index) === null).map(({ service }) => service.name).join('|');
}

function cardHtml(context: RenderContext, amount: NonNullable<Criteria['amount']>, placements: readonly Placement[], card: FeeCard): string {
  const { t, payload } = context;
  const highest = Math.max(...card.rows.map(({ quote }) => quote.fee));
  const lines = card.rows.map((row, position) => feeRowHtml(context, row, highest, position === 0, amount.currency)).join('');
  const silent = silentNames(placements, card.methods[0], card.index).split('|').filter((name) => name !== '');
  const newest = card.rows.map(({ quote }) => quote.observed).reduce((a, b) => (a > b ? a : b));
  const source = [silent.length === 0 ? '' : t.answer.unpublished(listLabel(payload.numbers, silent)), t.answer.feesSource(longDate(payload.numbers, newest))].filter((text) => text !== '').join(' · ');
  const title = t.answer.feesTitle(formatAmount(amount.amount, amount.currency, payload.numbers));

  return `<div class="card fees lift"><div class="top"><span class="ttl">${escapeHtml(title)}</span>${contextHtml(context, card.methods)}</div>${lines}<div class="src">${escapeHtml(source)}</div></div>`;
}

/** The services priced for the method at `index`, cheapest first. */
function pricedRows(placements: readonly Placement[], index: number): PricedRow[] {
  const rows = placements.flatMap((placement) => {
    const method = placement.quotes[index]?.method;
    const quote = method !== undefined && takes(placement, method) ? quoteAt(placement, index) : null;

    return quote === null ? [] : [{ placement, quote }];
  });

  return rows.sort((a, b) => a.quote.fee - b.quote.fee);
}

function quoteAt(placement: Placement, index: number): Quote | null {
  return placement.quotes[index]?.quote ?? null;
}

function takes(placement: Placement, method: MethodChoice): boolean {
  return !placement.missing.some((missing) => methodKey(missing) === methodKey(method));
}

function contextHtml(context: RenderContext, methods: readonly MethodChoice[]): string {
  const badges = methods.flatMap((method) => {
    const known = methodOf(context, method);

    return known === undefined ? [] : [methodBadgeHtml(known, BADGE_SIZE)];
  });
  const names = listLabel(context.payload.numbers, methods.map((method) => methodName(context, method)));

  return `<span class="ctx">${badges.join('')}${escapeHtml(names)}</span>`;
}

function feeRowHtml(context: RenderContext, row: PricedRow, highest: number, lowest: boolean, currency: string): string {
  const width = highest === 0 ? 0 : Math.max(4, Math.round((1000 * row.quote.fee) / highest) / 10);
  const colour = lowest ? 'var(--safran)' : 'var(--lagune)';
  const fee = formatAmount(row.quote.fee, currency, context.payload.numbers);
  const name = `<span class="nm"><span class="lm xs">${logoHtml(provider(context, row.placement))}</span>${escapeHtml(row.placement.service.name)}</span>`;

  return `<div class="frow">${name}<span class="bar"><i style="width:${width}%;background:${colour}"></i></span><span class="amt">${escapeHtml(fee)}<small>${escapeHtml(vatLabel(context, row.quote))}</small></span></div>`;
}

/** A service's fee on the amount: one figure when every method costs the same, else one line per method. */
export function feeCellHtml(context: RenderContext, placement: Placement, currency: string): string {
  const { t, payload } = context;
  const quotes = placement.quotes.filter(({ method }) => takes(placement, method));

  if (quotes.length === 0) return '<span class="fee"></span>';
  if (quotes.every(({ quote }) => quote === null)) return `<span class="fee"><span class="np">${escapeHtml(t.answer.notPublic)}</span></span>`;

  const only = quotes[0]?.quote;
  const alike = quotes.every(({ quote }) => quote !== null && quote.fee === only?.fee && quote.vatIncluded === only.vatIncluded);

  if (alike && only !== undefined && only !== null) {
    return `<span class="fee"><b>${escapeHtml(formatAmount(only.fee, currency, payload.numbers))}</b><span>${escapeHtml(vatLabel(context, only))}</span></span>`;
  }

  const lines = quotes.map(({ method, quote }) => {
    const value = quote === null ? t.answer.notPublic : `${formatAmount(quote.fee, currency, payload.numbers)} · ${vatLabel(context, quote)}`;

    return `<span class="ml"><i>${escapeHtml(methodName(context, method))}</i><span>${escapeHtml(value)}</span></span>`;
  });

  return `<span class="fee multi">${lines.join('')}</span>`;
}

function vatLabel(context: RenderContext, quote: Quote): string {
  const { answer } = context.t;

  if (quote.vatIncluded === undefined) return answer.vatUnknown;

  return quote.vatIncluded ? answer.vatIncluded : answer.vatExcluded;
}

function methodOf(context: RenderContext, method: MethodChoice): HeroMethod | undefined {
  return context.payload.display.methods.find((entry) => entry.key === methodKey(method));
}

/** The name of a payment method as the site shows it. */
export function methodName(context: RenderContext, method: MethodChoice): string {
  return methodOf(context, method)?.name ?? method.brand ?? method.kind;
}
