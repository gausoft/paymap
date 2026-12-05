import { formatAmount } from '../../lib/hero-format';
import { methodKey } from '../../lib/offer-match';
import { flagUrl } from '../../lib/site-format';
import type { Criteria, Findings, QuestionId } from '../types';
import type { AskView, ChoiceOption, RenderContext } from './chat-types';
import { escapeHtml } from './format';

export const GO_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

const TICK_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>';

/** Logos shown on the "found" line. */
const STACKED = 4;

/** A message of the visitor. */
export function meHtml(text: string, time: string): string {
  return `<div class="chat out"><div class="me">${escapeHtml(text)}</div><span class="stamp">${escapeHtml(time)}</span></div>`;
}

/** A message of Paymap: its text, then a block (a question, the answer) inside the same bubble. */
export function botHtml(inner: string, time: string, block = '', after = ''): string {
  const blockHtml = block === '' ? '' : `<div class="blk" data-block>${block}</div>`;

  return `<div class="chat in"><span class="who"><span class="mk halo" aria-hidden="true"><i></i></span>Paymap<span class="stamp">${escapeHtml(time)}</span></span><div class="bub">${inner}${blockHtml}</div>${after}</div>`;
}

/** The assistant at work: its mark pulsing beside a line of what it is doing. */
export function thinkingHtml(): string {
  return '<div class="chat in thinking"><span class="who"><span class="mk think" aria-hidden="true"><i></i></span>Paymap</span><p class="doing" data-doing></p></div>';
}

/** What the first message said, as chips: the country and the conditions read. */
export function gotHtml(context: RenderContext, criteria: Criteria): string {
  const chips = recapChips(context, criteria);

  return chips === '' ? '' : `<div class="got">${chips}</div>`;
}

/** Country, methods, conditions and amount, as chips. Shared by the first reply and the answer. */
export function recapChips(context: RenderContext, criteria: Criteria): string {
  const { display } = context.payload;
  const country = display.countries.find((entry) => entry.code === criteria.country);
  const chips: string[] = [];

  if (country !== undefined) chips.push(`<span><img src="${escapeHtml(flagUrl(country.code))}" alt="">${escapeHtml(country.name)}</span>`);

  const methods = criteria.methods.map((method) => display.methods.find((entry) => entry.key === methodKey(method))?.name ?? method.brand ?? method.kind);

  if (methods.length > 0) chips.push(`<span>${escapeHtml(methods.join(', '))}</span>`);

  for (const id of criteria.wanted) chips.push(`<span>${escapeHtml(context.t.conditions[id].yes)}</span>`);

  if (criteria.amount !== null) chips.push(`<span>${escapeHtml(formatAmount(criteria.amount.amount, criteria.amount.currency, context.payload.numbers))}</span>`);

  return chips.join('');
}

/** A question inside a bubble: its step, its title, its choices, then Skip and Confirm on the right. */
export function askHtml(context: RenderContext, view: AskView): string {
  const { t } = context;
  const strings = t.questions[view.question];
  const label = view.index === view.total ? t.lastStep : t.step(view.index, view.total);
  const width = Math.round((100 * view.index) / view.total);
  const hint = strings.hint === undefined ? '' : `<p>${escapeHtml(strings.hint)}</p>`;
  const options = view.options.map((option) => optionHtml(option, view.multiple)).join('');
  const columns = view.options.length === 2 ? ' two' : '';

  return (
    `<div class="qhead"><span class="step">${escapeHtml(label)}<span class="bar"><i style="width:${width}%"></i></span></span><h4>${escapeHtml(strings.title)}</h4>${hint}</div>` +
    `<div class="opts${columns}" role="group" aria-label="${escapeHtml(strings.title)}" data-multiple="${String(view.multiple)}">${options}</div>` +
    `<div class="askfoot">${view.skip === '' ? '' : `<button class="skip" type="button" data-action="skip">${escapeHtml(view.skip)}</button>`}` +
    `<button class="okbtn" type="button" data-action="confirm" data-label="${escapeHtml(view.confirm)}" disabled>${escapeHtml(view.confirm)} ${GO_ICON}</button></div>`
  );
}

function optionHtml(option: ChoiceOption, multiple: boolean): string {
  const icon = option.icon === '' ? '' : `<span class="ic">${option.icon}</span>`;

  return `<button class="opt" type="button" aria-pressed="false" data-value="${escapeHtml(option.value)}" data-label="${escapeHtml(option.label)}">${icon}<span class="lbl">${escapeHtml(option.label)}</span><span class="box${multiple ? '' : ' rad'}">${TICK_ICON}</span></button>`;
}

/** What a question becomes once answered or skipped. */
export function doneHtml(context: RenderContext, index: number, question: QuestionId): string {
  const title = context.t.questions[question].title;
  const [lead = '', rest = ''] = context.t.questionDone(index, '\u0000').split('\u0000');

  return `<div class="qdone">${escapeHtml(lead)}<b>${escapeHtml(title)}</b>${escapeHtml(rest)}</div>`;
}

/** How many services take the methods chosen, with their logos. */
export function foundHtml(context: RenderContext, findings: Findings, countryName: string): string {
  const placements = [...findings.all, ...findings.toConfirm, ...findings.partial];
  const logos = placements
    .slice(0, STACKED)
    .map(({ service }) => context.payload.display.providers.find((provider) => provider.slug === service.slug)?.mark)
    .filter((mark): mark is string => mark !== undefined)
    .map((mark) => `<img src="${escapeHtml(mark)}" alt="">`)
    .join('');

  return `<div class="found"><span class="n">${findings.candidates}</span><span>${escapeHtml(context.t.found(findings.candidates, countryName))}</span><span class="stack">${logos}</span></div>`;
}
