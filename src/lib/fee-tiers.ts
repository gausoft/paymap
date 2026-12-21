import type { ProviderStrings } from '../i18n/provider-types';
import type { FeeCost, FeePriceLine } from './fee-sheet-types';
import type { FeeTier } from './fee-view-types';
import { formatMoney, formatPercent } from './site-format';

/** A schedule by amount in one figure: what the merchant pays at least, or the span of fixed fees. */
export function tierHeadline(lines: readonly FeePriceLine[], strings: ProviderStrings): string {
  const costs = lines.flatMap((line) => (line.cost === undefined ? [] : [line.cost]));

  if (costs.every((cost) => cost.percent > 0)) {
    return lowestPercent(costs, strings);
  }

  const currency = costs.find((cost) => cost.currency !== undefined)?.currency;
  const oneCurrency = costs.every((cost) => cost.currency === undefined || cost.currency === currency);

  return currency !== undefined && oneCurrency && costs.every((cost) => cost.percent === 0) ? fixedSpan(costs, currency, strings) : strings.fees.byAmount;
}

/** One row per band; a cap or a floor of the band goes with its price. */
export function tierRows(lines: readonly FeePriceLine[]): FeeTier[] {
  return lines.map((line) => {
    const band = line.band ?? '';
    const limits = line.limits.slice(band.length).replace(/^, /, '');

    return { band, rate: limits === '' ? line.rate : `${line.rate}, ${limits}` };
  });
}

function lowestPercent(costs: readonly FeeCost[], strings: ProviderStrings): string {
  return strings.fees.startingAt(`${formatPercent(Math.min(...costs.map((cost) => cost.percent)), strings.locale)} %`);
}

function fixedSpan(costs: readonly FeeCost[], currency: string, strings: ProviderStrings): string {
  const amounts = costs.map((cost) => cost.fixed);
  const [low, high] = [Math.min(...amounts), Math.max(...amounts)];
  const most = formatMoney({ amount: high, currency }, strings.locale);

  return low === high ? most : strings.fees.range(formatMoney({ amount: low, currency }, strings.locale).replace(` ${currency}`, ''), most);
}
