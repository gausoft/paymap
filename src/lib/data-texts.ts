import type { Provider } from '../schema/provider';

/** Free text of a provider that its sheet shows as is: summary, notice, coverage notes, fee plans and notes, settlement notes, fact notes, onboarding documents, payout requirements and refused activities. */
export function displayedTexts(provider: Provider): string[] {
  const texts: string[] = [];

  pushDefined(texts, provider.summary);
  pushDefined(texts, provider.notice?.value);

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

  const { integration, onboarding, operations } = provider;
  const facts = [
    integration.public_docs, integration.sandbox, integration.webhook_signature, integration.official_sdks,
    integration.public_pricing, integration.pricing_route, integration.status_page,
    onboarding.signup, onboarding.individuals_allowed, onboarding.documents, onboarding.days, onboarding.security_deposit,
    operations.merchant_balance, operations.transaction_limits, operations.recurring_payments, operations.ecommerce_plugins,
    operations.payout_requirements, operations.prohibited_activities,
  ];

  for (const fact of facts) {
    pushDefined(texts, fact?.note);
  }

  texts.push(...(onboarding.documents?.value ?? []));
  texts.push(...(operations.payout_requirements?.value ?? []));
  texts.push(...(operations.prohibited_activities?.value ?? []));

  return [...new Set(texts)];
}

function pushDefined(texts: string[], text: string | undefined): void {
  if (text !== undefined) {
    texts.push(text);
  }
}
