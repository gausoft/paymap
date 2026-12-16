import type { Findings, QuestionId } from '../types';
import type { AskView, ChoiceOption, RenderContext } from './chat-types';
import { escapeHtml } from './format';
import { SHOWN_CHOICES } from './option-search';

export const GO_ICON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

const TICK_ICON = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 6.2l2.3 2.3 4.7-5"/></svg>';

/** Logos shown on the "found" line. */
const STACKED = 4;

/** A message of the visitor. */
export function meHtml(text: string, time: string): string {
  return `<div class="chat out"><div class="me">${escapeHtml(text)}</div><span class="stamp">${escapeHtml(time)}</span></div>`;
}

/** A message of Paymap: its text, then a block (a question, the answer) inside the same bubble. */
export function botHtml(inner: string, time: string, block = ''): string {
  const blockHtml = block === '' ? '' : `<div class="blk" data-block>${block}</div>`;

  return `<div class="chat in"><span class="who"><span class="mk halo" aria-hidden="true"><i></i></span>Paymap<span class="stamp">${escapeHtml(time)}</span></span><div class="bub">${inner}${blockHtml}</div></div>`;
}

/** The assistant at work: its mark pulsing beside a line of what it is doing. */
export function thinkingHtml(): string {
  return '<div class="chat in thinking"><span class="who"><span class="mk think" aria-hidden="true"><i></i></span>Paymap</span><p class="doing" data-doing></p></div>';
}

/** A question inside a bubble: its title, its choices, then Skip and Confirm on the right. */
export function askHtml(context: RenderContext, view: AskView): string {
  const { t } = context;
  const strings = t.questions[view.question];
  const hint = strings.hint === undefined ? '' : `<p>${escapeHtml(strings.hint)}</p>`;
  const shown = view.question === 'country' ? SHOWN_CHOICES : view.options.length;
  const options = view.options.map((option, index) => optionHtml(option, view.multiple, index >= shown)).join('');
  const columns = view.options.length === 2 ? ' two' : '';

  return (
    `<div class="qhead"><h4>${escapeHtml(strings.title)}</h4>${hint}</div>` +
    (view.question === 'country' ? searchHtml(context) : '') +
    `<div class="opts${columns}" role="group" aria-label="${escapeHtml(strings.title)}" data-multiple="${String(view.multiple)}">${options}</div>` +
    footHtml(view)
  );
}

function searchHtml(context: RenderContext): string {
  const { placeholder, none } = context.t.countrySearch;

  return `<input class="optfind" type="search" data-find placeholder="${escapeHtml(placeholder)}" aria-label="${escapeHtml(placeholder)}" autocomplete="off"><p class="optnone" data-none hidden>${escapeHtml(none)}</p>`;
}

/** One choice answers on its own tap: only several choices need a Confirm. */
function footHtml(view: AskView): string {
  const skip = view.skip === '' ? '' : `<button class="skip" type="button" data-action="skip">${escapeHtml(view.skip)}</button>`;
  const confirm = view.multiple ? `<button class="okbtn" type="button" data-action="confirm" data-label="${escapeHtml(view.confirm)}" disabled>${escapeHtml(view.confirm)} ${GO_ICON}</button>` : '';

  return skip + confirm === '' ? '' : `<div class="askfoot${view.multiple ? ' stuck' : ''}">${skip}${confirm}</div>`;
}

function optionHtml(option: ChoiceOption, multiple: boolean, hidden: boolean): string {
  const icon = option.icon === '' ? '' : `<span class="ic">${option.icon}</span>`;

  return `<button class="opt" type="button"${hidden ? ' hidden' : ''} aria-pressed="false" data-value="${escapeHtml(option.value)}" data-label="${escapeHtml(option.label)}">${icon}<span class="lbl">${escapeHtml(option.label)}</span><span class="box${multiple ? '' : ' rad'}">${TICK_ICON}</span></button>`;
}

/** What a question becomes once answered or skipped. */
export function doneHtml(context: RenderContext, question: QuestionId): string {
  return `<div class="qdone"><b>${escapeHtml(context.t.questions[question].title)}</b></div>`;
}

/** How many services take the methods chosen, with their logos. */
export function foundHtml(context: RenderContext, findings: Findings, where: string): string {
  const placements = [...findings.all, ...findings.toConfirm, ...findings.partial];
  const logos = placements
    .slice(0, STACKED)
    .map(({ service }) => context.payload.display.providers.find((provider) => provider.slug === service.slug)?.mark)
    .filter((mark): mark is string => mark !== undefined)
    .map((mark) => `<img src="${escapeHtml(mark)}" alt="">`)
    .join('');

  return `<div class="found"><span class="n">${findings.candidates}</span><span>${escapeHtml(context.t.found(findings.candidates, where))}</span><span class="stack">${logos}</span></div>`;
}
