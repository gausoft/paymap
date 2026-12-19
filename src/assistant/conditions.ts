import type { Answer, ConditionDeclaration } from './types';

/**
 * Every condition the assistant asks about. To add one: an id in `CONDITION_IDS`, an entry here,
 * and its labels in the assistant strings. A silent sheet answers `unknown`, never `no`.
 */
export const CONDITIONS: readonly ConditionDeclaration[] = [
  {
    id: 'individuals',
    features: ['individuals'],
    answer: ({ onboarding }, country) => {
      const fact = onboarding.individuals_allowed;

      // The fact holds only where its source speaks: outside the countries it names, it is unknown.
      return fact?.countries === undefined || fact.countries.includes(country) ? fromBoolean(fact?.value) : 'unknown';
    },
  },
  {
    id: 'sandbox',
    features: ['sandbox', 'sandbox-self-serve'],
    answer: ({ integration }) => {
      const access = integration.sandbox?.value;

      if (access === undefined) return 'unknown';
      if (access === 'self_serve') return 'yes';

      return access === 'after_kyc' ? 'partial' : 'no';
    },
  },
  {
    id: 'automatic_settlement',
    features: ['settlement-automatic'],
    answer: ({ settlements }, country) => {
      const here = settlements.filter((delay) => delay.country === undefined || delay.country === country);

      const automatic = here.some((delay) => delay.trigger === 'automatic');
      const onRequest = here.some((delay) => delay.trigger === 'on_request');

      // Pages that disagree keep one entry each: the answer is partial, never a clean yes.
      if (automatic && onRequest) return 'partial';
      if (automatic) return 'yes';

      return here.length > 0 && here.every((delay) => delay.trigger === 'on_request') ? 'no' : 'unknown';
    },
  },
  {
    id: 'public_docs',
    // Asked, never read from a message: "doc" and "api" name too many other things.
    features: [],
    answer: ({ integration }) => fromBoolean(integration.public_docs?.value),
  },
  {
    id: 'signed_webhook',
    features: ['webhook', 'webhook-hmac'],
    answer: ({ integration }) => {
      const signature = integration.webhook_signature?.value;

      if (signature === undefined) return 'unknown';
      if (signature === 'hmac' || signature === 'asymmetric') return 'yes';

      return signature === 'none' ? 'no' : 'partial';
    },
  },
  {
    id: 'official_sdk',
    features: ['sdk'],
    answer: ({ integration }) => {
      const sdks = integration.official_sdks?.value;

      if (sdks === undefined) return 'unknown';

      return sdks.length > 0 ? 'yes' : 'no';
    },
  },
];

function fromBoolean(value: boolean | undefined): Answer {
  if (value === undefined) return 'unknown';

  return value ? 'yes' : 'no';
}
