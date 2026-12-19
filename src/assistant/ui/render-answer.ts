import type { Criteria, Findings, Placement } from '../types';
import type { RenderContext } from './chat-types';
import { escapeHtml, listLabel } from './format';
import { GO_ICON } from './render-ask';
import { feeCellHtml, feesHtml, methodName } from './render-fees';
import { logoHtml, provider } from './render-logo';
import { inCountry } from './in-country';

const MARKS = { yes: '✓', no: '✕', partial: '◐', unknown: '?' } as const;

const CLASSES = { yes: 'ok', no: 'no', partial: 'part', unknown: 'unk' } as const;

/** The answer: what was found, the fees on the amount, the services in three groups, what to check. */
export function answerHtml(context: RenderContext, criteria: Criteria, findings: Findings): { inner: string; block: string } {
  const placements = [...findings.all, ...findings.toConfirm, ...findings.partial];
  const inner = `<p>${escapeHtml(introText(context, findings, criteria))}</p>${leftOutHtml(context, findings)}`;

  if (placements.length === 0) return { inner, block: '' };

  const currency = criteria.amount?.currency ?? '';
  const block = feesHtml(context, criteria, placements) + groupsHtml(context, findings, currency) + checkHtml(context, placements);

  return { inner, block };
}

function introText(context: RenderContext, findings: Findings, criteria: Criteria): string {
  const { t, payload } = context;
  const found = payload.display.countries.find((entry) => entry.code === criteria.country);
  const country = found === undefined ? '' : inCountry(context.locale, found.code, found.name);

  if (findings.candidates === 0) return findings.companiesOnly > 0 ? t.answer.onlyCompanies(country, findings.methodsAsked > 0) : t.answer.nothing(country);
  if (findings.methodsMet < findings.methodsAsked) return t.answer.fewMethods(country);
  if (findings.all.length === 0) return t.answer.none(findings.candidates, country);

  return t.answer.some(findings.candidates, country, listLabel(payload.numbers, findings.all.map(({ service }) => service.name)));
}

/** Says how many services were left out, so a shorter list never looks like the whole market. */
function leftOutHtml(context: RenderContext, findings: Findings): string {
  if (findings.companiesOnly === 0 || findings.candidates === 0) return '';

  return `<p>${escapeHtml(context.t.answer.leftOut(findings.companiesOnly))}</p>`;
}

function groupsHtml(context: RenderContext, findings: Findings, currency: string): string {
  const { groups, services } = context.t.answer;
  const parts: Array<[string, readonly Placement[]]> = [
    [groups.all, findings.all],
    [groups.toConfirm, findings.toConfirm],
    [groups.partial, findings.partial],
  ];

  return parts
    .filter(([, rows]) => rows.length > 0)
    .map(([title, rows]) => `<div class="grp"><b>${escapeHtml(title)}</b><span>${escapeHtml(services(rows.length))}</span></div>${rows.map((row) => serviceHtml(context, row, currency)).join('')}`)
    .join('');
}

/** One service: logo, name, conditions met, what each condition says, its fee, a link to its sheet. */
function serviceHtml(context: RenderContext, placement: Placement, currency: string): string {
  const { t } = context;
  const sheet = provider(context, placement);
  const full = placement.met === placement.total ? ' full' : '';
  const answers = placement.answers.map(({ id, answer }) => pillHtml(CLASSES[answer], MARKS[answer], answer === 'unknown' ? t.conditions[id].yes : t.conditions[id][answer]));
  const missing = placement.missing.map((method) => pillHtml('no', MARKS.no, t.answer.missing(methodName(context, method))));
  const fee = feeCellHtml(context, placement, currency);

  return (
    `<a class="lift svc" href="${escapeHtml(sheet?.href ?? '#')}" aria-label="${escapeHtml(t.answer.openSheet(placement.service.name))}">` +
    `<span class="logo">${logoHtml(sheet)}</span>` +
    `<span style="min-width:0"><span class="nm"><b>${escapeHtml(placement.service.name)}</b><span class="sc${full}">${escapeHtml(t.answer.score(placement.met, placement.total))}</span></span>` +
    `<span class="pills">${[...missing, ...answers].join('')}</span></span>${fee}<span class="go">${GO_ICON}</span></a>`
  );
}

function pillHtml(kind: string, mark: string, label: string): string {
  return `<span class="st ${kind}"><span aria-hidden="true">${mark}</span>${escapeHtml(label)}</span>`;
}

/** What to check before choosing: every condition a sheet does not answer yet. */
function checkHtml(context: RenderContext, placements: readonly Placement[]): string {
  const { t, payload } = context;
  const items = placements.flatMap((placement) => {
    const silent = placement.answers.filter(({ answer }) => answer === 'unknown').map(({ id }) => t.conditions[id].yes.toLocaleLowerCase(payload.numbers));

    return silent.length === 0 ? [] : [`<li>${escapeHtml(t.answer.silent(placement.service.name, listLabel(payload.numbers, silent)))}</li>`];
  });

  return items.length === 0 ? '' : `<p class="check">${escapeHtml(t.answer.check)}</p><ul>${items.join('')}</ul>`;
}
