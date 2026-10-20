import type { Provider } from '../schema/provider';
import { METHOD_LABELS, SOURCE_LABELS } from './site-labels';
import type { Lookups, SourceLink } from './site-types';

type Fee = Provider['fees'][number];
type Method = Fee['method'];
type Money = NonNullable<Fee['fixed']>;

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

const NUMBER_FORMAT = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });

/** Percentages keep every published decimal: 1.875 stays 1.875. */
const PERCENT_FORMAT = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 6 });

/** `2026-10-20` as `20 Oct 2026`. */
export function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

/** The source a value points to. Keys are checked by the build, so a missing one is a bug. */
export function sourceLink(provider: Provider, key: string): SourceLink {
  const source = provider.sources[key];

  if (source === undefined) {
    throw new Error(`${provider.slug}: unknown source "${key}"`);
  }

  return { url: source.url, label: SOURCE_LABELS[source.kind] ?? source.kind, observedAt: formatDate(source.observed_at) };
}

/** A brand name when the data names one, otherwise the kind of method. */
export function methodName(method: Method, lookups: Lookups): string {
  const brand = method.brand === undefined ? undefined : lookups.brands.get(method.brand);

  return brand ?? METHOD_LABELS[method.kind] ?? method.kind;
}

export function formatMoney(money: Money): string {
  return `${NUMBER_FORMAT.format(money.amount)} ${money.currency}`;
}

/** `1.8 % + 100 XOF, max 2,000 XOF` from the parts the source publishes. */
export function feeText(fee: Fee): string {
  const parts = [fee.percent === undefined ? undefined : `${PERCENT_FORMAT.format(fee.percent)} %`];
  parts.push(fee.fixed === undefined ? undefined : formatMoney(fee.fixed));

  const free = (fee.percent ?? 0) === 0 && (fee.fixed?.amount ?? 0) === 0;
  const base = free ? 'Free' : parts.filter((part) => part !== undefined).join(' + ');
  const limits = [
    fee.minimum === undefined ? undefined : `min ${formatMoney(fee.minimum)}`,
    fee.cap === undefined ? undefined : `max ${formatMoney(fee.cap)}`,
  ].filter((part) => part !== undefined);

  return limits.length === 0 ? base : `${base}, ${limits.join(', ')}`;
}

const CARD_ORIGIN_LABELS: Record<NonNullable<Fee['card_origin']>, string> = {
  local: 'Local cards',
  regional: 'Regional cards',
  international: 'International cards',
};

const PAYER_LABELS: Record<NonNullable<Fee['payer']>, string> = {
  merchant: 'Paid by the merchant',
  customer: 'Paid by the customer',
  configurable: 'Payer configurable',
};

/** Card origin, payer and VAT, when the source states them: `Local cards · Paid by the customer · VAT included`. */
export function feeQualifiers(fee: Fee): string {
  const parts = [
    fee.card_origin === undefined ? undefined : CARD_ORIGIN_LABELS[fee.card_origin],
    fee.payer === undefined ? undefined : PAYER_LABELS[fee.payer],
    fee.vat_included === undefined ? undefined : fee.vat_included ? 'VAT included' : 'VAT excluded',
  ];

  return parts.filter((part) => part !== undefined).join(' · ');
}

/** The amount band of a tiered fee, or an empty string. */
export function bandText(fee: Fee): string {
  if (fee.band === undefined) {
    return '';
  }

  const { from, to } = fee.band;

  if (from !== undefined && to !== undefined) {
    return `${formatMoney(from)} to ${formatMoney(to)}`;
  }

  return from === undefined ? `Up to ${formatMoney(to as Money)}` : `From ${formatMoney(from)}`;
}

export function initial(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}

export function flagUrl(country: string): string {
  return `https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags/${country.toLowerCase()}.svg`;
}
