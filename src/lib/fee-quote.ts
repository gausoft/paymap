import type { Provider } from '../schema/provider';
import type { FeeRule, Money } from './fee-quote-types';
import type { MethodChoice } from './offer-types';

/** The collection fees of a provider as quote rules. Payout, refund and other directions are left out. */
export function feeRules(provider: Provider): FeeRule[] {
  return provider.fees
    .filter((fee) => fee.direction === 'collection')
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
    }));
}

/**
 * The fee charged on a payment, from the published rules that apply to it, or `null` when none does.
 * When several rules apply (local and international cards, several plans), the lowest is kept:
 * it is the price a merchant can get, and the provider page lists every rule.
 */
export function quoteFee(rules: readonly FeeRule[], country: string, method: MethodChoice, payment: Money): number | null {
  const quotes = rules
    .filter((rule) => appliesTo(rule, country, method, payment))
    .map((rule) => ruleFee(rule, payment.amount));

  return quotes.length === 0 ? null : Math.min(...quotes);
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
