import type { Provider } from '../schema/provider';
import type { FeeRule, Money, Quote } from './fee-quote-types';
import type { MethodChoice } from './offer-types';

/**
 * The online collection fees of a provider as quote rules. Payout, refund and other directions are left
 * out, and so are the rates restricted to in-person payments, a merchant app or a segment, and the
 * starting rates, which are not a price every merchant gets.
 */
export function feeRules(provider: Provider): FeeRule[] {
  return provider.fees
    .filter((fee) => fee.direction === 'collection' && fee.restricted_to === undefined && fee.starting_rate !== true)
    .map((fee) => ({
      country: fee.country,
      kind: fee.method.kind,
      brand: fee.method.brand,
      percent: fee.percent,
      fixed: fee.fixed,
      minimum: fee.minimum,
      cap: fee.cap,
      from: fee.band?.from,
      to: fee.band?.to,
      vatIncluded: fee.vat_included,
      ...(fee.approximate === true ? { approximate: true } : {}),
      observed: observedAt(provider, fee.source),
    }));
}

/** Source keys are checked by the build, so a missing one is a bug. */
function observedAt(provider: Provider, key: string): string {
  const source = provider.sources[key];

  if (source === undefined) throw new Error(`${provider.slug}: unknown source "${key}"`);

  return source.observed_at;
}

/**
 * The fee charged on a payment, from the published rules that apply to it, or `null` when none does.
 * When several rules apply (local and international cards, several online plans), the lowest is kept:
 * it is the price a merchant can get, and the provider page lists every rule.
 */
export function quoteFee(rules: readonly FeeRule[], country: string, method: MethodChoice, payment: Money): Quote | null {
  const quotes = rules
    .filter((rule) => appliesTo(rule, country, method, payment))
    .map((rule) => ({ fee: ruleFee(rule, payment.amount), vatIncluded: rule.vatIncluded, observed: rule.observed, ...(rule.approximate === true ? { approximate: true } : {}) }))
    .sort((a, b) => a.fee - b.fee || Number(a.vatIncluded === undefined) - Number(b.vatIncluded === undefined) || b.observed.localeCompare(a.observed));

  return quotes[0] ?? null;
}

/** A rule without a brand covers every brand of its kind; a rule in another currency cannot be priced. */
function appliesTo(rule: FeeRule, country: string, method: MethodChoice, payment: Money): boolean {
  if (rule.country !== country || rule.kind !== method.kind) return false;
  if (rule.brand !== undefined && method.brand !== undefined && rule.brand !== method.brand) return false;

  const amounts = [rule.fixed, rule.minimum, rule.cap, rule.from, rule.to].filter((money) => money !== undefined);
  if (amounts.some((money) => money.currency !== payment.currency)) return false;

  return (rule.from === undefined || payment.amount >= rule.from.amount) && (rule.to === undefined || payment.amount <= rule.to.amount);
}

function ruleFee(rule: FeeRule, amount: number): number {
  const raw = (amount * (rule.percent ?? 0)) / 100 + (rule.fixed?.amount ?? 0);
  const floored = rule.minimum === undefined ? raw : Math.max(raw, rule.minimum.amount);
  const capped = rule.cap === undefined ? floored : Math.min(floored, rule.cap.amount);

  return Math.round(capped * 100) / 100;
}
