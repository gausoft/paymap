import type { Provider } from '../schema/provider';
import type { Report } from './dataset-types';

/** Kinds the coverage must name by brand, so an unnamed one silently leaves the page. */
const NAMED_KINDS: readonly string[] = ['card', 'mobile_money'];

/**
 * Priced methods whose sources name no brand for the country, as `<provider> <country> <kind>`.
 * Add one only after reading every official page, logos included.
 */
export const UNNAMED_BY_SOURCES: ReadonlySet<string> = new Set([
  'feexpay CI card',
  'geniuspay NG mobile_money',
  'qosic BJ card',
  'qosic CI card',
  'qosic CI mobile_money',
  'qosic TG card',
]);

/** A collection fee for cards or mobile money needs the same kind in the coverage of that country. */
export function checkFeeCoverage(provider: Provider, report: Report, unnamed: ReadonlySet<string> = UNNAMED_BY_SOURCES): void {
  if (provider.status !== 'verified') return;

  const covered = new Set(provider.coverage.flatMap((entry) => entry.methods.map((method) => `${entry.country} ${method.kind}`)));
  const reported = new Set<string>();

  provider.fees.forEach((fee, i) => {
    const pair = `${fee.country} ${fee.method.kind}`;

    if (fee.direction !== 'collection' || !NAMED_KINDS.includes(fee.method.kind)) return;
    if (covered.has(pair) || reported.has(pair) || unnamed.has(`${provider.slug} ${pair}`)) return;

    reported.add(pair);
    report(`fees.${i}.method.kind`, `A ${fee.method.kind} fee is listed for ${fee.country}, but its coverage names no ${fee.method.kind}`);
  });
}
