import type { FailureKind, Finding, Verdict } from './watch-types';

/** Minimum consecutive "gone" readings before a page is reported as gone. */
export const GONE_CONFIRMATIONS = 2;

const VERDICTS: Verdict[] = ['changed', 'unreadable', 'baseline', 'unchanged'];
const FAILURES: FailureKind[] = ['blocked', 'gone', 'robots', 'needs-script', 'error'];
const MAX_LINES = 5;
const MAX_WIDTH = 160;

/**
 * Markdown report. Line 3 is a contract with the source-watch workflow, which parses it with sed:
 * `changed: N · unreadable: N · baseline: N · unchanged: N`. Unreadable is the sum of every state in which
 * the page was not read, so the "blind" alert keeps working; the detail goes on line 4.
 */
export function renderReport(findings: Finding[], today: string): string {
  const counts = VERDICTS.map((verdict) => `${verdict}: ${findings.filter((f) => f.verdict === verdict).length}`);
  const lines = [`# Source watch, ${today}`, '', counts.join(' · '), ...details(findings), ''];

  lines.push(...section('changed', findings.filter((f) => f.verdict === 'changed')));

  for (const kind of FAILURES) {
    const group = findings.filter((f) => f.verdict === 'unreadable' && f.failure === kind && isReported(f));

    lines.push(...section(`unreadable: ${kind}`, group));
  }

  lines.push(...section('baseline', findings.filter((f) => f.verdict === 'baseline')));
  lines.push(...section('unchanged', findings.filter((f) => f.verdict === 'unchanged')));

  return `${lines.join('\n')}\n`;
}

/** A page seen gone once is not reported yet: it may be a deploy in progress. */
function isReported(finding: Finding): boolean {
  return finding.failure !== 'gone' || (finding.goneCount ?? 0) >= GONE_CONFIRMATIONS;
}

/** Optional lines under the counts. They are for people: the workflow reads line 3 only. */
function details(findings: Finding[]): string[] {
  const unreadable = unreadableDetail(findings);
  const textOnly = findings.filter((f) => f.textOnly === true).length;

  const unconfirmed = findings.filter((f) => f.unconfirmed === true && f.deferred !== true).length;
  const deferred = findings.filter((f) => f.deferred === true).length;

  return [
    ...(unreadable === '' ? [] : [unreadable]),
    ...(textOnly === 0 ? [] : [`text-only changes, counted as unchanged: ${textOnly}`]),
    ...(unconfirmed === 0 ? [] : [`changes the second reading did not confirm, counted as unchanged: ${unconfirmed}`]),
    ...(deferred === 0 ? [] : [`changes left for the next run, the confirmation limit of this run was spent: ${deferred}`]),
  ];
}

function unreadableDetail(findings: Finding[]): string {
  const failed = findings.filter((f) => f.verdict === 'unreadable');
  const parts = FAILURES.flatMap((kind) => {
    const group = failed.filter((f) => f.failure === kind);
    const waiting = group.filter((f) => !isReported(f)).length;

    if (group.length === 0) return [];

    return [waiting > 0 ? `${kind} ${group.length} (${waiting} first sighting)` : `${kind} ${group.length}`];
  });

  return parts.length === 0 ? '' : `unreadable by cause: ${parts.join(' · ')}`;
}

function section(title: string, group: Finding[]): string[] {
  if (group.length === 0) return [];

  return [`## ${title}`, '', ...group.flatMap(renderFinding)];
}

function renderFinding({ page, reason, diff }: Finding): string[] {
  const out = [`- ${page.url}`, `  cited by ${page.cited_by.join(', ')}; last read by a maintainer ${page.observed_at}`];

  if (reason !== undefined) out.push(`  reason: ${reason}`);

  if (diff !== undefined) out.push(...preview('+', diff.added), ...preview('-', diff.removed));

  return out;
}

function preview(sign: string, lines: string[]): string[] {
  const shown = lines.slice(0, MAX_LINES).map((line) => `  ${sign} ${clip(line)}`);

  return lines.length > MAX_LINES ? [...shown, `  ${sign} (${lines.length - MAX_LINES} more)`] : shown;
}

function clip(line: string): string {
  return line.length > MAX_WIDTH ? `${line.slice(0, MAX_WIDTH - 1)}…` : line;
}
