import type { Provider } from '../schema/provider';
import type { FeeCost } from './fee-sheet-types';

type Fee = Provider['fees'][number];

/** A fee shown as free (no amount, or zero) ranks first, as `rateText` says it. */
export function feeCost(fee: Fee): FeeCost {
  const percent = fee.percent ?? 0;
  const fixed = fee.fixed?.amount ?? 0;
  const rank = percent === 0 && fixed === 0 ? 0 : fee.percent !== undefined && percent > 0 ? 1 : 2;

  return { rank, percent, fixed, currency: fee.fixed?.currency };
}

/** Fixed amounts are compared only in the same currency; otherwise the data order stays. */
export function cheaper(a: FeeCost, b: FeeCost): number {
  if (a.rank !== b.rank || a.percent !== b.percent) {
    return a.rank - b.rank || a.percent - b.percent;
  }

  return a.currency === b.currency ? a.fixed - b.fixed : 0;
}
