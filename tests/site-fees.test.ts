import { describe, expect, it } from 'vitest';

import { PROVIDER_EN } from '../src/i18n/provider-en';
import { integrationFacts, onboardingFacts } from '../src/lib/site-facts';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { SOURCE } from './fixtures/records';

describe('integrationFacts', () => {
  it('colours a sourced answer by its level in the transparency index and leaves an unsourced one blank', () => {
    const record = providerSchema.parse(
      provider({
        sources: { evidence: SOURCE },
        integration: {
          public_docs: { value: true, source: 'evidence' },
          sandbox: { value: 'none', source: 'evidence' },
          official_sdks: { value: [], source: 'evidence' },
        },
      }),
    );
    const facts = integrationFacts(record, PROVIDER_EN);
    const find = (label: string): (typeof facts)[number] | undefined => facts.find((entry) => entry.label === label);

    expect(find(PROVIDER_EN.facts.publicDocs)?.pill).toBe('good');
    expect(find(PROVIDER_EN.facts.testMode)).toMatchObject({ pill: 'bad', value: 'No' });
    expect(find(PROVIDER_EN.facts.sdks)).toMatchObject({ pill: 'bad', value: 'None' });
    expect(find(PROVIDER_EN.facts.statusPage)?.value).toBeNull();
  });

  it('links a status page and shows it by its short address', () => {
    const record = providerSchema.parse(
      provider({ sources: { evidence: SOURCE }, integration: { status_page: { value: 'https://status.example.com/', source: 'evidence' } } }),
    );
    const status = integrationFacts(record, PROVIDER_EN).find((entry) => entry.label === PROVIDER_EN.facts.statusPage);

    expect(status).toMatchObject({ value: 'status.example.com', href: 'https://status.example.com/' });
    expect(status?.pill).toBeUndefined();
  });
});

describe('onboardingFacts', () => {
  it('says how to apply and keeps a deposit plain whatever the answer', () => {
    const record = providerSchema.parse(
      provider({
        sources: { evidence: SOURCE },
        onboarding: { signup: { value: 'on_request', source: 'evidence' }, security_deposit: { value: true, source: 'evidence' } },
      }),
    );
    const facts = onboardingFacts(record, PROVIDER_EN);

    expect(facts[0]).toMatchObject({ label: PROVIDER_EN.facts.signup, value: 'On request, after contacting the provider' });
    expect(facts.find((entry) => entry.label === PROVIDER_EN.facts.securityDeposit)?.pill).toBe('plain');
  });
});
