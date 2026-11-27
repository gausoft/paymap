import type { ProviderStrings } from '../i18n/provider-types';
import { dataText } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import { transparency } from './transparency';
import type { PointLevel } from './transparency-types';
import { sourceLabel } from './site-sources';
import type { Fact, Pill } from './site-types';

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
