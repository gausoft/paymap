import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';

import { renderReport } from '../src/lib/watch-report';
import type { FailureKind, Finding, Verdict, WatchedPage } from '../src/lib/watch-types';

const page = (n: number): WatchedPage => ({ url: `https://example.com/${n}`, cited_by: ['acme/fees'], observed_at: '2026-11-04' });

function finding(n: number, verdict: Verdict, extra: Partial<Finding> = {}): Finding {
  return { page: page(n), verdict, ...extra };
}

function failed(n: number, failure: FailureKind): Finding {
  return finding(n, 'unreadable', { failure, reason: failure, ...(failure === 'gone' ? { goneCount: 1 } : {}) });
}

/** Runs the exact sed expressions of the "Count what moved" step of the workflow on line 3 of a report. */
function workflowCounts(report: string): Record<string, number> {
  const sed = (script: string, input: string): string => execFileSync('sed', ['-n', script], { input }).toString().trim();
  const line = sed('3p', report);
  const count = (name: string): number => Number(sed(`s/.*${name}: \\([0-9]*\\).*/\\1/p`, line).split('\n')[0]);

  return {
    changed: Number(sed('s/^changed: \\([0-9]*\\).*/\\1/p', line)),
    unreadable: count('unreadable'),
    baseline: count('baseline'),
    unchanged: count('unchanged'),
  };
}

describe('report line 3, parsed by the workflow', () => {
  const findings: Finding[] = [
    finding(1, 'changed', { diff: { added: ['2.9 %'], removed: ['3.5 %'] } }),
    failed(2, 'blocked'),
    failed(3, 'gone'),
    failed(4, 'robots'),
    failed(5, 'needs-script'),
    failed(6, 'error'),
    finding(7, 'baseline'),
    finding(8, 'unchanged', { textOnly: true }),
    finding(9, 'unchanged'),
    finding(10, 'unchanged', { unconfirmed: true }),
  ];

  it('keeps the four counts on line 3, with every non-readable state inside "unreadable"', () => {
    const report = renderReport(findings, '2026-12-07');

    expect(report.split('\n')[2]).toBe('changed: 1 · unreadable: 5 · baseline: 1 · unchanged: 3');
    expect(workflowCounts(report)).toEqual({ changed: 1, unreadable: 5, baseline: 1, unchanged: 3 });
  });

  it('keeps the counts summing to the number of pages, so the 40 % blind rule stays exact', () => {
    const counts = workflowCounts(renderReport(findings, '2026-12-07'));

    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(findings.length);
  });

  it('puts the details below line 3 and shows facts as + and -', () => {
    const report = renderReport(findings, '2026-12-07');

    expect(report).toContain('unreadable by cause: blocked 1 · gone 1 (1 first sighting) · robots 1 · needs-script 1 · error 1');
    expect(report).toContain('text-only changes, counted as unchanged: 1');
    expect(report).toContain('  + 2.9 %');
    expect(report).toContain('  - 3.5 %');
  });

  it('says apart the changes the second reading refused and those the budget deferred', () => {
    const report = renderReport([finding(1, 'unchanged', { unconfirmed: true }), finding(2, 'unchanged', { unconfirmed: true, deferred: true })], '2026-12-07');

    expect(report).toContain('did not confirm, counted as unchanged: 1');
    expect(report).toContain('left for the next run, the confirmation limit of this run was spent: 1');
    expect(report.split('\n')[2]).toBe('changed: 0 · unreadable: 0 · baseline: 0 · unchanged: 2');
  });

  it('writes a report with nothing unusual as the same four counts', () => {
    expect(renderReport([finding(1, 'unchanged')], '2026-12-07').split('\n')[2]).toBe('changed: 0 · unreadable: 0 · baseline: 0 · unchanged: 1');
  });
});
