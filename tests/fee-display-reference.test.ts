import { describe, expect, it } from 'vitest';

import { providerStrings } from '../src/i18n/translate';
import { feeSections } from '../src/lib/fee-sheet';
import { dataRoot, loadSite } from '../src/lib/site-data';

/**
 * Sheets whose fees differ from country to country keep their cards exactly: these providers
 * have no uniform direction and no note found twice, so the model of their cards is the one the
 * site showed before notes were said once. A change here is a change to what visitors read.
 */
const DETAILED = ['zainpay', 'ozow'];

/** What the model keeps for notes said elsewhere: it changes nothing on a sheet that says no note twice. */
const MODEL_ONLY = new Set(['remark', 'rest', 'precise', 'commonRemark', 'commonRest', 'band', 'cost', 'restriction']);

const site = loadSite(dataRoot());

function withoutModelFields(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (key, child) => (MODEL_ONLY.has(key) ? undefined : child)));
}

describe('detailed fee sheets', () => {
  for (const locale of ['en', 'fr'] as const) {
    it.each(DETAILED)(`keeps the cards of %s (${locale})`, (slug) => {
      const provider = site.published.find((entry) => entry.slug === slug);
      const sections = feeSections(provider as NonNullable<typeof provider>, site.lookups, providerStrings(locale));

      expect(withoutModelFields(sections.map(({ direction, shared, cards }) => ({ direction, shared, cards })))).toMatchSnapshot();
      expect(sections.every((section) => section.uniform === null && section.groups.length === 0)).toBe(true);
    });
  }
});
