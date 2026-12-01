import { LOCALES, type Locale } from '../i18n/locales';
import { catalogueStrings, dataText, homeStrings, providerStrings, ui } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import type { ShareCardPage } from './share-card-types';
import { activeCountries } from './site-countries';
import type { SiteData } from './site-types';

/** Size recommended by the major social networks for a large link preview. */
export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;

/** Longest detail line before it is cut, so it stays on three lines of the image. */
export const DETAIL_MAX = 150;

/** One preview image per indexed page: each home, each list, each provider sheet. */
export function shareCardPages(site: SiteData): ShareCardPage[] {
  const countryCount = activeCountries(site.published).length;

  return LOCALES.flatMap((locale) => [
    homeCard(locale),
    catalogueCard(locale, site.published.length),
    countriesCard(locale, countryCount),
    ...site.published.map((provider) => providerCard(locale, provider, site)),
  ]);
}

/** Address of the preview image of a page path such as `/en/providers/wave`. */
export function shareImagePath(pathname: string): string {
  return `/og${pathname.replace(/\/$/, '')}.png`;
}

function homeCard(locale: Locale): ShareCardPage {
  const home = homeStrings(locale);

  return {
    path: locale,
    card: { locale, eyebrow: 'paymap.africa', title: `${home.hero.lead} ${home.hero.accent}`, detail: home.hero.sub },
  };
}

function catalogueCard(locale: Locale, count: number): ShareCardPage {
  const catalogue = catalogueStrings(locale);

  return {
    path: `${locale}/providers`,
    card: { locale, eyebrow: catalogue.eyebrow, title: catalogue.heading, detail: `${ui(locale).search.found[count === 1 ? 'one' : 'other'].replace('{count}', String(count))} · ${catalogue.intro}` },
  };
}

function countriesCard(locale: Locale, count: number): ShareCardPage {
  const page = homeStrings(locale).countries.page;

  return {
    path: `${locale}/countries`,
    card: { locale, eyebrow: page.eyebrow, title: page.heading, detail: shorten(`${ui(locale).search.countries(count)} · ${page.intro}`) },
  };
}

function providerCard(locale: Locale, provider: Provider, site: SiteData): ShareCardPage {
  const countries = new Set(provider.coverage.map((entry) => entry.country)).size;
  const summary = provider.summary === undefined ? providerStrings(locale).descriptionFallback(provider.name) : dataText(locale, provider.summary);
  const logo = site.lookups.marks.get(provider.slug);

  return {
    path: `${locale}/providers/${provider.slug}`,
    card: {
      locale,
      eyebrow: ui(locale).search.countries(countries),
      title: provider.name,
      detail: shorten(summary),
      ...(logo === undefined ? {} : { logo }),
    },
  };
}

/** Cuts a long text at a word boundary and marks the cut. */
function shorten(text: string): string {
  if (text.length <= DETAIL_MAX) {
    return text;
  }

  const space = text.lastIndexOf(' ', DETAIL_MAX);
  const cut = space > 0 ? space : DETAIL_MAX;

  return `${text.slice(0, cut).replace(/[,.;:]$/, '')}…`;
}
