import { describe, expect, it } from 'vitest';

import { providerSchema } from '../src/schema/provider';
import type { Dataset } from '../src/lib/dataset-types';
import { providerStrings } from '../src/i18n/translate';
import { selectSite } from '../src/lib/site-data';
import { feeText, formatDate } from '../src/lib/site-format';
import { provider } from './fixtures/build';
import { FEE, REFERENCE_DATA, SOURCE } from './fixtures/records';

const VERIFIED = {
  status: 'verified',
  verified_at: '2026-10-20',
  sources: { evidence: SOURCE },
  coverage: [{ country: 'TG', methods: [{ kind: 'mobile_money', brand: 'orange-money' }], currencies: ['XOF'], source: 'evidence' }],
};

function datasetOf(records: Array<Record<string, unknown>>): Dataset {
  return {
    ...structuredClone(REFERENCE_DATA),
    providers: records.map((record) => ({ file: `data/providers/${String(record['slug'])}.json`, provider: providerSchema.parse(record) })),
    registers: [],
  };
}

describe('selectSite', () => {
  it('publishes verified providers only and counts drafts', () => {
    const site = selectSite(
      datasetOf([
        provider({ slug: 'zeta-pay', name: 'Zeta Pay', ...VERIFIED }),
        provider({ slug: 'draft-pay', name: 'Draft Pay' }),
        provider({ slug: 'alpha-pay', name: 'Alpha Pay', ...VERIFIED }),
      ]),
    );

    expect(site.published.map((entry) => entry.slug)).toEqual(['alpha-pay', 'zeta-pay']);
    expect(site.draftCount).toBe(1);
  });

  it('counts countries covered by published providers only', () => {
    const draftInCameroon = { coverage: [{ country: 'CM', methods: [{ kind: 'card', brand: 'visa' }], currencies: ['XAF'], source: 'evidence' }] };
    const site = selectSite(
      datasetOf([
        provider({ slug: 'alpha-pay', ...VERIFIED }),
        provider({ slug: 'draft-pay', sources: { evidence: SOURCE }, ...draftInCameroon }),
      ]),
    );

    expect(site.countriesCovered).toBe(1);
    expect(site.countriesInScope).toBe(REFERENCE_DATA.countries.length);
  });

  it('shows nothing when every provider is a draft', () => {
    const site = selectSite(datasetOf([provider()]));

    expect(site.published).toEqual([]);
    expect(site.draftCount).toBe(1);
    expect(site.countriesCovered).toBe(0);
  });
});

describe('site formatting', () => {
  it('writes fees from the parts the source publishes', () => {
    const fee = providerSchema.parse(provider({ sources: { evidence: SOURCE }, fees: [FEE] })).fees[0];

    expect(fee === undefined ? '' : feeText(fee, providerStrings('en'))).toBe('1.8 %');
  });

  it('formats dates in UTC, in the language of the page', () => {
    expect(formatDate('2026-10-20', 'en')).toBe('20 Oct 2026');
    expect(formatDate('2026-10-28', 'fr')).toBe('28 octobre 2026');
  });

  it('writes the same fee in French', () => {
    const fee = providerSchema.parse(provider({ sources: { evidence: SOURCE }, fees: [FEE] })).fees[0];

    expect(fee === undefined ? '' : feeText(fee, providerStrings('fr'))).toBe('1,8 %');
  });

  it('says a starting rate is only a starting rate', () => {
    const record = provider({ sources: { evidence: SOURCE }, fees: [{ ...FEE, starting_rate: true }] });
    const fee = providerSchema.parse(record).fees[0];

    expect(fee === undefined ? '' : feeText(fee, providerStrings('fr'))).toBe('À partir de 1,8 %');
    expect(fee === undefined ? '' : feeText(fee, providerStrings('en'))).toBe('From 1.8 %');
  });
});
