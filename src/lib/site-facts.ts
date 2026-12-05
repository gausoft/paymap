import type { ProviderStrings } from '../i18n/provider-types';
import { countryName } from '../i18n/country-names';
import { dataText } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { TransactionLimit } from '../schema/amount-types';
import { formatMoney } from './site-format';
import { transparency } from './transparency';
import type { PointLevel } from './transparency-types';
import { sourceLabel } from './site-sources';
import type { Fact, OperationFact, OperationId, Pill } from './site-types';

interface Sourced<T> {
  value: T;
  source: string;
  note?: string | undefined;
}

/** The pill of each transparency level: the sheet and the index say the same thing. */
const LEVEL_PILLS: Record<PointLevel, Pill> = { yes: 'good', partial: 'plain', no: 'bad' };

/**
 * The six points of the transparency index, in the order the method page lists them. A sourced
 * point is a pill coloured by its level in the index; an unsourced one stays a dash. SDKs and
 * status page answer with a list or an address, not a yes or no: they stay plain text, and turn
 * into a red pill only when the answer is that there is none.
 */
export function integrationFacts(provider: Provider, strings: ProviderStrings): Fact[] {
  const { integration } = provider;
  const { facts } = strings;
  const { points } = transparency(provider);
  const pill = (level: PointLevel): Pill => LEVEL_PILLS[level];
  const statusUrl = integration.status_page?.value ?? null;
  const status = fact(facts.statusPage, integration.status_page, (value) => (value === null ? strings.no : sourceLabel(value)), strings, points.status === 'no' ? 'bad' : undefined);

  return [
    fact(facts.publicDocs, integration.public_docs, (value) => yesNo(value, strings), strings, pill(points.docs)),
    fact(facts.testMode, integration.sandbox, (value) => (value === 'none' ? strings.no : strings.sandbox[value]), strings, pill(points.sandbox)),
    fact(facts.webhookSecurity, integration.webhook_signature, (value) => strings.signatures[value], strings, pill(points.webhooks)),
    fact(facts.sdks, integration.official_sdks, (value) => (value.length === 0 ? strings.none : value.join(', ')), strings, points.sdks === 'no' ? 'bad' : undefined),
    fact(facts.publicPricing, integration.public_pricing, (value) => yesNo(value, strings), strings, pill(points.pricing)),
    statusUrl === null ? status : { ...status, href: statusUrl },
  ];
}

export function onboardingFacts(provider: Provider, strings: ProviderStrings): Fact[] {
  const { onboarding } = provider;
  const { facts } = strings;

  return [
    fact(facts.signup, onboarding.signup, (value) => strings.signupRoutes[value], strings),
    fact(facts.individuals, onboarding.individuals_allowed, (value) => yesNo(value, strings), strings, onboarding.individuals_allowed?.value === true ? 'good' : 'bad'),
    fact(facts.documents, onboarding.documents, (value) => value.map((doc) => dataText(strings.locale, doc)).join(', '), strings),
    fact(facts.timeToOpen, onboarding.days, ({ min, max }) => strings.days(min, max), strings),
    // A deposit is a cost to the merchant: neither answer is shown as good or bad news.
    fact(facts.securityDeposit, onboarding.security_deposit, (value) => yesNo(value, strings), strings, 'plain'),
  ];
}

export function operationsFacts(provider: Provider, strings: ProviderStrings): OperationFact[] {
  const { operations } = provider;
  const { facts } = strings;
  const texts = (values: string[]): string[] => values.map((text) => dataText(strings.locale, text));
  const balance = operations.merchant_balance;
  const refused = operations.prohibited_activities;
  const point = (id: OperationId, shown: Fact): OperationFact => ({ ...shown, id });

  // Where the money lands is shown only when sourced: most pages do not say, and a gap there would read as a warning.
  const held = balance === undefined ? [] : [point('balance', fact(facts.merchantBalance, balance, (value) => (value ? strings.balance.held(provider.name) : strings.balance.direct), strings))];

  return [
    ...held,
    point('limits', fact(facts.limits, operations.transaction_limits, (limits) => limits.map((limit) => limitLine(limit, strings)).join(' · '), strings)),
    point('recurring', fact(facts.recurring, operations.recurring_payments, (value) => yesNo(value, strings), strings, operations.recurring_payments?.value === true ? 'good' : 'bad')),
    point('plugins', fact(facts.plugins, operations.ecommerce_plugins, (value) => (value.length === 0 ? strings.none : value.join(', ')), strings, operations.ecommerce_plugins?.value.length === 0 ? 'bad' : undefined)),
    point('payout', fact(facts.payoutRequirements, operations.payout_requirements, (values) => texts(values).join(', '), strings)),
    { ...point('prohibited', fact(facts.prohibited, refused, (values) => texts(values).join(', '), strings)), ...(refused === undefined ? {} : { items: texts(refused.value) }) },
  ];
}

/** `200 XOF to 9,999,999 XOF`, prefixed with the country when the limit holds in one country only. */
function limitLine(limit: TransactionLimit, strings: ProviderStrings): string {
  const amounts = limitAmounts(limit, strings);

  return limit.country === undefined ? amounts : strings.inCountry(countryName(strings.locale, limit.country), amounts);
}

/** Smallest and largest amount as one phrase; the schema guarantees at least one bound. */
function limitAmounts({ minimum, maximum }: TransactionLimit, { locale, fees }: ProviderStrings): string {
  if (maximum === undefined) {
    return minimum === undefined ? '' : fees.from(formatMoney(minimum, locale));
  }

  if (minimum === undefined) {
    return fees.upTo(formatMoney(maximum, locale));
  }

  return fees.range(formatMoney(minimum, locale), formatMoney(maximum, locale));
}

/** `pill` shows the value as a pill of that tone; without it the value is plain text. */
function fact<T>(label: string, sourced: Sourced<T> | undefined, show: (value: T) => string, strings: ProviderStrings, pill?: Pill): Fact {
  if (sourced === undefined) {
    return { label, value: null };
  }

  const value = show(sourced.value);
  const shown: Fact = pill === undefined ? { label, value, source: sourced.source } : { label, value, pill, source: sourced.source };

  return sourced.note === undefined ? shown : { ...shown, note: dataText(strings.locale, sourced.note) };
}

function yesNo(value: boolean, strings: ProviderStrings): string {
  return value ? strings.yes : strings.no;
}
