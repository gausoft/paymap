import type { z } from 'zod';

import type { AmountBand, AmountLimits, FeeAmounts, Money, RuleProblem, TransactionLimit } from './amount-types';

/** True for a real calendar day written `YYYY-MM-DD`, so `2026-02-30` is refused. */
export function isCalendarDate(value: string): boolean {
  const [year, month, day] = value.split('-').map(Number);

  if (year === undefined || month === undefined || day === undefined) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** A band needs at least one bound, one currency, and `from` not above `to`. */
export function bandProblems(band: AmountBand): RuleProblem[] {
  const { from, to } = band;

  if (from === undefined && to === undefined) {
    return [{ path: [], message: 'A band needs `from`, `to`, or both' }];
  }

  if (from === undefined || to === undefined) {
    return [];
  }

  if (from.currency !== to.currency) {
    return [{ path: ['to', 'currency'], message: 'Band bounds must use the same currency' }];
  }

  if (from.amount > to.amount) {
    return [{ path: ['to', 'amount'], message: 'Band `from` must not exceed `to`' }];
  }

  return [];
}

/** A payment limit needs a bound; both bounds share a currency and stay in order. */
export function limitProblems(limit: AmountLimits): RuleProblem[] {
  const { minimum, maximum } = limit;

  if (minimum === undefined && maximum === undefined) {
    return [{ path: [], message: 'A limit needs `minimum`, `maximum`, or both' }];
  }

  if (minimum !== undefined && maximum !== undefined && minimum.currency !== maximum.currency) {
    return [{ path: ['maximum', 'currency'], message: 'Limit bounds must use the same currency' }];
  }

  return exceeds(minimum, maximum) ? [{ path: ['maximum', 'amount'], message: '`minimum` must not exceed `maximum`' }] : [];
}

/** One limit per country at most, the limit without a country counting as its own entry. */
export function limitListProblems(limits: TransactionLimit[]): RuleProblem[] {
  const seen = new Set<string>();
  const problems: RuleProblem[] = [];

  limits.forEach((limit, i) => {
    const key = limit.country ?? '';

    if (seen.has(key)) {
      problems.push({ path: [String(i), 'country'], message: 'Only one limit per country, and one without a country' });
    }

    seen.add(key);
  });

  return problems;
}

/** Cap and minimum bound a percentage, so they need one and must stay consistent. */
export function feeAmountProblems(fee: FeeAmounts): RuleProblem[] {
  const problems: RuleProblem[] = [];

  if (fee.percent === undefined && fee.fixed === undefined) {
    problems.push({ path: [], message: 'A fee needs a percent, a fixed amount, or both' });
  }

  if (fee.percent === undefined && fee.cap !== undefined) {
    problems.push({ path: ['cap'], message: 'A cap only applies to a percent fee' });
  }

  if (fee.percent === undefined && fee.minimum !== undefined) {
    problems.push({ path: ['minimum'], message: 'A minimum only applies to a percent fee' });
  }

  if (exceeds(fee.minimum, fee.cap)) {
    problems.push({ path: ['minimum', 'amount'], message: 'A minimum must not exceed the cap' });
  }

  if (exceeds(fee.fixed, fee.cap)) {
    problems.push({ path: ['cap', 'amount'], message: 'A cap must not be below the fixed amount' });
  }

  return problems;
}

/** `low` is above `high`, both present and in the same currency. */
function exceeds(low: Money | undefined, high: Money | undefined): boolean {
  if (low === undefined || high === undefined || low.currency !== high.currency) {
    return false;
  }

  return low.amount > high.amount;
}

/** Turns rule problems into schema issues, so they surface like any other parse error. */
export function addRuleProblems(problems: RuleProblem[], ctx: z.RefinementCtx): void {
  for (const problem of problems) {
    ctx.addIssue({ code: 'custom', path: problem.path, message: problem.message });
  }
}
