import type { Locale } from '../i18n/locales';
import type { StructuredData, TrailStep } from './structured-data-types';

/** Name the site is known by in search results. */
const SITE_NAME = 'Paymap';

/** The site itself, declared on each home page so search engines show its name. */
export function websiteData(locale: Locale, url: string, description: string): StructuredData {
  return { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, alternateName: 'paymap.africa', url, inLanguage: locale, description };
}

/** The trail from the home page to the current page, as shown on screen. */
export function breadcrumbData(steps: readonly TrailStep[]): StructuredData {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: steps.map((step, index) => ({ '@type': 'ListItem', position: index + 1, name: step.name, item: step.url })),
  };
}
