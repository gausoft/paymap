import type { Provider } from '../schema/provider';

/** Free text of a provider that its sheet shows as is: summary, coverage notes, fee plans and notes, settlement notes, fact notes, onboarding documents. */
export function displayedTexts(provider: Provider): string[] {
  const texts: string[] = [];

  pushDefined(texts, provider.summary);

  for (const entry of provider.coverage) {
    pushDefined(texts, entry.note);
  }

  for (const fee of provider.fees) {
    pushDefined(texts, fee.plan);
    pushDefined(texts, fee.note);
  }

  for (const delay of provider.settlements) {
    pushDefined(texts, delay.note);
  }

  const { integration, onboarding } = provider;
  const facts = [
    integration.public_docs, integration.sandbox, integration.webhook_signature, integration.official_sdks,
    integration.public_pricing, integration.status_page,
    onboarding.signup, onboarding.individuals_allowed, onboarding.documents, onboarding.days, onboarding.security_deposit,
  ];

  for (const fact of facts) {
    pushDefined(texts, fact?.note);
  }

  texts.push(...(onboarding.documents?.value ?? []));

  return [...new Set(texts)];
}

function pushDefined(texts: string[], text: string | undefined): void {
  if (text !== undefined) {
    texts.push(text);
  }
}
