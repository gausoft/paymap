import type { Locale } from '../i18n/locales';
import type { Question } from './country-questions-types';
import { DATA_LICENCE_URL, OPEN_DATA_CSV_PATH, OPEN_DATA_JSON_PATH } from './open-data';
import type { ListEntry, ProviderEntity, StructuredData, TermEntry, TrailStep } from './structured-data-types';

/** Name the site is known by in search results. */
const SITE_NAME = 'Paymap';

/** Address of the site, shared by the organisation and its logo. */
const SITE_URL = 'https://paymap.africa';

/** Identifier the website points to as its publisher. */
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

/** Square icon the site already serves, used as the organisation logo. */
const LOGO_URL = `${SITE_URL}/apple-touch-icon.png`;

/** The site itself, declared on each home page so search engines show its name. */
export function websiteData(locale: Locale, url: string, description: string): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'paymap.africa',
    url,
    inLanguage: locale,
    description,
    publisher: { '@id': ORGANIZATION_ID },
  };
}

/** Who publishes the site, declared next to the website on each home page. */
export function organizationData(): StructuredData {
  return { '@context': 'https://schema.org', '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL, logo: LOGO_URL };
}

/** The open data behind the list, with its licence and downloads, for dataset search engines. */
export function datasetData(locale: Locale, url: string, name: string, description: string): StructuredData {
  const download = (format: string, path: string): StructuredData => ({
    '@context': 'https://schema.org',
    '@type': 'DataDownload',
    encodingFormat: format,
    contentUrl: `${SITE_URL}${path}`,
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name,
    description,
    url,
    inLanguage: locale,
    license: DATA_LICENCE_URL,
    isAccessibleForFree: true,
    creator: { '@type': 'Organization', '@id': ORGANIZATION_ID, name: SITE_NAME, url: SITE_URL },
    distribution: [download('application/json', OPEN_DATA_JSON_PATH), download('text/csv', OPEN_DATA_CSV_PATH)],
  };
}

/** The provider a sheet is about, described from the facts of its record. */
export function providerData(provider: ProviderEntity, sheetUrl: string): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${sheetUrl}#provider`,
    name: provider.name,
    url: provider.website,
    ...(provider.description === undefined ? {} : { description: provider.description }),
    ...(provider.logo === undefined ? {} : { logo: provider.logo }),
  };
}

/** The trail from the home page to the current page, as shown on screen. */
export function breadcrumbData(steps: readonly TrailStep[]): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((step, index) => ({ '@type': 'ListItem', position: index + 1, name: step.name, item: step.url })),
  };
}

/** Questions a page answers on screen, in the same words. */
export function faqData(questions: readonly Question[]): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(({ question, answer }) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })),
  };
}

/** The items a list page shows, in the order it shows them. */
export function itemListData(entries: readonly ListEntry[]): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({ '@type': 'ListItem', position: index + 1, name: entry.name, url: entry.url })),
  };
}

/** The glossary and its definitions, so a search engine can quote one term. */
export function glossaryData(name: string, url: string, locale: Locale, terms: readonly TermEntry[]): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTermSet',
    '@id': `${url}#glossary`,
    name,
    url,
    inLanguage: locale,
    hasDefinedTerm: terms.map((term) => ({
      '@type': 'DefinedTerm',
      name: term.name,
      ...(term.aliases.length === 0 ? {} : { alternateName: term.aliases }),
      description: term.description,
      url: term.url,
      inDefinedTermSet: `${url}#glossary`,
    })),
  };
}
