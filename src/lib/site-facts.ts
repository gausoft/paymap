import type { Provider } from '../schema/provider';
import { SANDBOX_LABELS, SIGNATURE_LABELS } from './site-labels';
import type { Fact } from './site-types';

interface Sourced<T> {
  value: T;
  source: string;
  note?: string | undefined;
}

/** The six points of the transparency index, in the order the method page lists them. */
export function integrationFacts(provider: Provider): Fact[] {
  const { integration } = provider;

  return [
    fact('Public documentation', integration.public_docs, yesNo),
    fact('Test mode', integration.sandbox, (value) => SANDBOX_LABELS[value] ?? value),
    fact('Webhook security', integration.webhook_signature, (value) => SIGNATURE_LABELS[value] ?? value),
    fact('Official SDKs', integration.official_sdks, (value) => (value.length === 0 ? 'None' : value.join(', '))),
    fact('Published pricing', integration.public_pricing, yesNo),
    fact('Status page', integration.status_page, (value) => value ?? 'None'),
  ];
}

export function onboardingFacts(provider: Provider): Fact[] {
  const { onboarding } = provider;

  return [
    fact('Open to individuals, without a company', onboarding.individuals_allowed, yesNo),
    fact('Documents asked', onboarding.documents, (value) => value.join(', ')),
    fact('Time to open an account', onboarding.days, ({ min, max }) => (min === max ? `${min} days` : `${min} to ${max} days`)),
    fact('Security deposit', onboarding.security_deposit, yesNo),
  ];
}

function fact<T>(label: string, sourced: Sourced<T> | undefined, show: (value: T) => string): Fact {
  if (sourced === undefined) {
    return { label, value: null };
  }

  const shown: Fact = { label, value: show(sourced.value), source: sourced.source };

  return sourced.note === undefined ? shown : { ...shown, note: sourced.note };
}

function yesNo(value: boolean): string {
  return value ? 'Yes' : 'No';
}
