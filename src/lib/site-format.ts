import type { Locale } from '../i18n/locales';
import type { ProviderStrings } from '../i18n/provider-types';
import type { Provider } from '../schema/provider';
import type { Lookups, SourceLink } from './site-types';

type Fee = Provider['fees'][number];
type Method = Fee['method'];
type Money = NonNullable<Fee['fixed']>;

const INTL_TAGS: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR' };

const DATE_FORMATS: Record<Locale, Intl.DateTimeFormat> = {
  en: new Intl.DateTimeFormat(INTL_TAGS.en, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
  fr: new Intl.DateTimeFormat(INTL_TAGS.fr, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
};

const NUMBER_FORMATS: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat(INTL_TAGS.en, { maximumFractionDigits: 2 }),
  fr: new Intl.NumberFormat(INTL_TAGS.fr, { maximumFractionDigits: 2 }),
};

/** Percentages keep every published decimal: 1.875 stays 1.875. */
const PERCENT_FORMATS: Record<Locale, Intl.NumberFormat> = {
  en: new Intl.NumberFormat(INTL_TAGS.en, { maximumFractionDigits: 6 }),
  fr: new Intl.NumberFormat(INTL_TAGS.fr, { maximumFractionDigits: 6 }),
};

/** `2026-10-20` as `20 Oct 2026`, or `20 octobre 2026` in French. */
export function formatDate(iso: string, locale: Locale): string {
  return DATE_FORMATS[locale].format(new Date(`${iso}T00:00:00Z`));
}

/** The source a value points to. Keys are checked by the build, so a missing one is a bug. */
export function sourceLink(provider: Provider, key: string, strings: ProviderStrings): SourceLink {
  const source = provider.sources[key];

  if (source === undefined) {
    throw new Error(`${provider.slug}: unknown source "${key}"`);
  }

  return { url: source.url, label: strings.sourceKinds[source.kind], observedAt: formatDate(source.observed_at, strings.locale) };
}

/** A brand name when the data names one, otherwise the kind of method. */
export function methodName(method: Method, lookups: Lookups, strings: ProviderStrings): string {
  const brand = method.brand === undefined ? undefined : lookups.brands.get(method.brand);

  return brand ?? strings.methods[method.kind];
}

export function formatMoney(money: Money, locale: Locale): string {
  return `${NUMBER_FORMATS[locale].format(money.amount)} ${money.currency}`;
}

/** `1.8 % + 100 XOF, max 2,000 XOF` from the parts the source publishes. */
export function feeText(fee: Fee, strings: ProviderStrings): string {
  const { locale } = strings;
  const parts = [fee.percent === undefined ? undefined : `${PERCENT_FORMATS[locale].format(fee.percent)} %`];
  parts.push(fee.fixed === undefined ? undefined : formatMoney(fee.fixed, locale));

  const free = (fee.percent ?? 0) === 0 && (fee.fixed?.amount ?? 0) === 0;
  const base = free ? strings.fees.free : parts.filter((part) => part !== undefined).join(' + ');
  const limits = [
    fee.minimum === undefined ? undefined : `${strings.fees.min} ${formatMoney(fee.minimum, locale)}`,
    fee.cap === undefined ? undefined : `${strings.fees.max} ${formatMoney(fee.cap, locale)}`,
  ].filter((part) => part !== undefined);

  return limits.length === 0 ? base : `${base}, ${limits.join(', ')}`;
}

/** Card origin, payer and VAT, when the source states them: `Local cards · Paid by the customer · VAT included`. */
export function feeQualifiers(fee: Fee, strings: ProviderStrings): string {
  const { fees } = strings;
  const parts = [
    fee.card_origin === undefined ? undefined : fees.cardOrigins[fee.card_origin],
    fee.payer === undefined ? undefined : fees.payers[fee.payer],
    fee.vat_included === undefined ? undefined : fee.vat_included ? fees.vatIncluded : fees.vatExcluded,
  ];

  return parts.filter((part) => part !== undefined).join(' · ');
}

/** The amount band of a tiered fee, or an empty string. */
export function bandText(fee: Fee, strings: ProviderStrings): string {
  if (fee.band === undefined) {
    return '';
  }

  const { locale } = strings;
  const { from, to } = fee.band;

  if (from !== undefined && to !== undefined) {
    return strings.fees.range(formatMoney(from, locale), formatMoney(to, locale));
  }

  return from === undefined ? strings.fees.upTo(formatMoney(to as Money, locale)) : strings.fees.from(formatMoney(from, locale));
}

export function initial(name: string): string {
  return name.trim().charAt(0).toUpperCase();
}

export function flagUrl(country: string): string {
  return `https://cdn.jsdelivr.net/gh/HatScripts/circle-flags/flags/${country.toLowerCase()}.svg`;
}
