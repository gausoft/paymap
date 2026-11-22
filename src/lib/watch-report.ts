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

  if (diff !== undefined && diff.added.length + diff.removed.length === 0) {
    out.push('  the text moved (order or repeated lines) but no line was added or removed');
  }

  out.push(...preview('+', diff?.added ?? []), ...preview('-', diff?.removed ?? []));

  return out;
}

function preview(sign: string, lines: string[]): string[] {
  const shown = lines.slice(0, MAX_LINES).map((line) => `  ${sign} ${clip(line)}`);

  return lines.length > MAX_LINES ? [...shown, `  ${sign} (${lines.length - MAX_LINES} more)`] : shown;
}

function clip(line: string): string {
  return line.length > MAX_WIDTH ? `${line.slice(0, MAX_WIDTH - 1)}…` : line;
}
