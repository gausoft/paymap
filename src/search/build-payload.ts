import type { Locale } from '../i18n/locales';
import { localePath } from '../i18n/translate';
import { badgeTone } from '../lib/catalogue';
import { glossaryEntries } from '../lib/glossary-entries';
import { glossaryLook } from '../lib/glossary-look';
import { initial } from '../lib/site-format';
import type { SiteData } from '../lib/site-types';
import { buildSearchIndex } from './build-index';
import type { SearchPayload, SectionResult } from './payload-types';
import { sectionLook } from './section-look';
import { SECTIONS } from './vocabulary';

/** What the search window of a locale loads when it opens. */
export function buildSearchPayload(site: SiteData, locale: Locale): SearchPayload {
  return {
    index: buildSearchIndex({ locale, providers: site.published, reference: site.reference }),
    cards: providerCards(site, locale),
    sections: SECTIONS.map(({ id, label }): SectionResult => ({ id, label: label[locale], ...sectionLook(id) })),
    // Definitions mention countries and methods in passing: only names answer here.
    terms: glossaryEntries(site.glossary, locale).map((entry) => ({ ...entry, body: '' })),
    definitions: glossaryResults(site, locale),
  };
}

function providerCards({ published, lookups }: SiteData, locale: Locale): SearchPayload['cards'] {
  return Object.fromEntries(
    published.map(({ slug, name }) => [
      slug,
      { href: localePath(locale, `/providers/${slug}`), mark: lookups.marks.get(slug) ?? null, initial: initial(name), tone: badgeTone(name) },
    ]),
  );
}

function glossaryResults({ glossary }: SiteData, locale: Locale): SearchPayload['definitions'] {
  return Object.fromEntries(
    glossary.flatMap((group) =>
      group.terms.map((term) => [
        term.id,
        { name: term[locale].name, definition: term[locale].definition, href: `${localePath(locale, '/glossary')}#${term.id}`, ...glossaryLook(term, group.tone) },
      ]),
    ),
  );
}
