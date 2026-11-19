import type { ProviderStrings } from '../i18n/provider-types';
import type { Provider } from '../schema/provider';
import type { Fact } from './site-types';

interface Sourced<T> {
  value: T;
  source: string;
  note?: string | undefined;
}

/** The six points of the transparency index, in the order the method page lists them. */
export function integrationFacts(provider: Provider, strings: ProviderStrings): Fact[] {
  const { integration } = provider;
  const { facts } = strings;

  return [
    fact(facts.publicDocs, integration.public_docs, (value) => yesNo(value, strings)),
    fact(facts.testMode, integration.sandbox, (value) => strings.sandbox[value]),
    fact(facts.webhookSecurity, integration.webhook_signature, (value) => strings.signatures[value]),
    fact(facts.sdks, integration.official_sdks, (value) => (value.length === 0 ? strings.none : value.join(', '))),
    fact(facts.publicPricing, integration.public_pricing, (value) => yesNo(value, strings)),
    fact(facts.statusPage, integration.status_page, (value) => value ?? strings.none),
  ];
}

export function onboardingFacts(provider: Provider, strings: ProviderStrings): Fact[] {
  const { onboarding } = provider;
  const { facts } = strings;

  return [
    fact(facts.individuals, onboarding.individuals_allowed, (value) => yesNo(value, strings)),
    fact(facts.documents, onboarding.documents, (value) => value.join(', ')),
    fact(facts.timeToOpen, onboarding.days, ({ min, max }) => strings.days(min, max)),
    fact(facts.securityDeposit, onboarding.security_deposit, (value) => yesNo(value, strings)),
  ];
}

function fact<T>(label: string, sourced: Sourced<T> | undefined, show: (value: T) => string): Fact {
  if (sourced === undefined) {
    return { label, value: null };
  }

  const shown: Fact = { label, value: show(sourced.value), source: sourced.source };

  return sourced.note === undefined ? shown : { ...shown, note: sourced.note };
}

function yesNo(value: boolean, strings: ProviderStrings): string {
  return value ? strings.yes : strings.no;
}
