import { describe, expect, it } from 'vitest';

import { ownLicences, ownRegulators } from '../src/lib/own-licences';
import { providerSchema } from '../src/schema/provider';
import { provider } from './fixtures/build';
import { LICENCE, SOURCE } from './fixtures/records';

describe('own licences', () => {
  it('leaves out a licence held by a partner', () => {
    const parsed = providerSchema.parse(
      provider({
        sources: { register: SOURCE },
        licences: [{ ...LICENCE, partner: true }, { ...LICENCE, country: 'SN' }],
      }),
    );

    expect(ownLicences(parsed).map((licence) => licence.country)).toEqual(['SN']);
  });

  it('gives no regulator when every licence is a partner one', () => {
    const parsed = providerSchema.parse(provider({ sources: { register: SOURCE }, licences: [{ ...LICENCE, partner: true }] }));

    expect(ownRegulators(parsed)).toEqual([]);
  });
});
