import { countryName } from '../i18n/country-names';
import type { Locale } from '../i18n/locales';
import { homeStrings, localePath } from '../i18n/translate';
import { heroData } from '../lib/hero-data';
import type { SiteData } from '../lib/site-types';
import { buildSearchPayload } from '../search/build-payload';
import type { AssistantPayload } from './payload-types';
import { assistantServices, readingReference } from './prepare';

/** The assistant data of one language, written in the page at build time. */
export function assistantPayload(site: SiteData, locale: Locale): AssistantPayload {
  const picker = homeStrings(locale).hero.picker;
  const { initial: _initial, ...display } = heroData(site, {
    countryName: (code) => countryName(locale, code),
    kinds: picker.kinds,
    providerHref: (slug) => localePath(locale, `/providers/${slug}`),
  });
  const entities = buildSearchPayload(site, locale).index.entities;

  return {
    services: assistantServices(site.published),
    reference: readingReference(entities, site.reference),
    display,
    numbers: picker.numbers,
    verified: site.published.map((provider) => provider.verified_at ?? '').reduce((a, b) => (a > b ? a : b), ''),
  };
}
