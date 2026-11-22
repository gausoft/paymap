import type { Finding, Verdict } from './watch-types';

const ORDER: Verdict[] = ['changed', 'unreadable', 'baseline', 'unchanged'];
const MAX_LINES = 5;
const MAX_WIDTH = 160;

/** Markdown report: what moved first, then what could not be read, then the rest. */
export function renderReport(findings: Finding[], today: string): string {
  const counts = ORDER.map((verdict) => `${verdict}: ${findings.filter((f) => f.verdict === verdict).length}`);
  const lines = [`# Source watch, ${today}`, '', counts.join(' · '), ''];

  for (const verdict of ORDER) {
    const group = findings.filter((finding) => finding.verdict === verdict);

    if (group.length === 0) continue;

    lines.push(`## ${verdict}`, '');

    for (const finding of group) lines.push(...renderFinding(finding));
  }

  return `${lines.join('\n')}\n`;
}

function renderFinding({ page, verdict, reason, diff }: Finding): string[] {
  const out = [`- ${page.url}`, `  cited by ${page.cited_by.join(', ')}; last read by a maintainer ${page.observed_at}`];

  if (reason !== undefined) out.push(`  reason: ${reason}`);
  if (verdict === 'changed' && diff === undefined) out.push('  no earlier text on this machine, so no line-by-line diff');

  for (const line of diff?.added.slice(0, MAX_LINES) ?? []) out.push(`  + ${clip(line)}`);
  for (const line of diff?.removed.slice(0, MAX_LINES) ?? []) out.push(`  - ${clip(line)}`);

  return out;
}

function clip(line: string): string {
  return line.length > MAX_WIDTH ? `${line.slice(0, MAX_WIDTH - 1)}…` : line;
}
