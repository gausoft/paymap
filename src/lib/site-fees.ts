import type { Provider } from '../schema/provider';
import { FEE_DIRECTIONS } from '../schema/constants';
import type { FeeGroup } from './site-types';

/** Fees grouped by direction in the schema order, rows kept in the order the source lists them. */
export function feeGroups(provider: Provider): FeeGroup[] {
  const groups: FeeGroup[] = [];

  for (const direction of FEE_DIRECTIONS) {
    const fees = provider.fees.filter((fee) => fee.direction === direction);

    if (fees.length > 0) {
      groups.push({ direction, fees, sharedSource: sharedSource(fees) });
    }
  }

  return groups;
}

function sharedSource(fees: FeeGroup['fees']): string | null {
  const sources = new Set(fees.map((fee) => fee.source));

  return sources.size === 1 ? (fees[0]?.source ?? null) : null;
}

/** The country to print on a row: only when it differs from the row above. */
export function countryChanged(fees: FeeGroup['fees'], index: number): boolean {
  return index === 0 || fees[index - 1]?.country !== fees[index]?.country;
}
