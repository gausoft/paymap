import { countryName } from '../i18n/country-names';
import { LOCALES, type Locale } from '../i18n/locales';
import { dataText } from '../i18n/data-text';
import { catalogueStrings, countryPageStrings, glossaryStrings, homeStrings, privacyStrings, providerStrings, ui } from '../i18n/translate';
import type { Provider } from '../schema/provider';
import { countryPageCodes, countryPath, countryView } from './country-page';
import { providerProfile } from './share-card-profile';
import type { ShareCardPage } from './share-card-types';
import { shorten } from './shorten';
import { activeCountries } from './site-countries';
import type { SiteData } from './site-types';

/** Size recommended by the major social networks for a large link preview. */
export const SHARE_CARD_WIDTH = 1200;
export const SHARE_CARD_HEIGHT = 630;

/** Longest detail line before it is cut, so it stays on three lines of the image. */
export const DETAIL_MAX = 150;

/**
 * One preview image per indexed page: each list, each country, each provider sheet. The home pages are
 * the exception: their preview is a capture of the home itself, kept in `public/og/`.
 */
export function shareCardPages(site: SiteData): ShareCardPage[] {
  const countryCount = activeCountries(site.published).length;

  return LOCALES.flatMap((locale) => [
    catalogueCard(locale, site.published.length),
    countriesCard(locale, countryCount),
    glossaryCard(locale),
    privacyCard(locale),
    ...countryPageCodes(site.published).map((code) => countryCard(locale, code, site)),
    ...site.published.map((provider) => providerCard(locale, provider, site)),
  ]);
}

/** Address of the preview image of a page path such as `/en/providers/wave`. */
export function shareImagePath(pathname: string): string {
  return `/og${pathname.replace(/\/$/, '')}.png`;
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
    card: { locale, eyebrow: page.eyebrow, title: page.heading, detail: shorten(`${ui(locale).search.countries(count)} · ${page.intro}`, DETAIL_MAX) },
  };
}

function glossaryCard(locale: Locale): ShareCardPage {
  const t = glossaryStrings(locale);

  return { path: `${locale}/glossary`, card: { locale, eyebrow: t.eyebrow, title: t.heading, detail: shorten(t.intro, DETAIL_MAX) } };
}

function privacyCard(locale: Locale): ShareCardPage {
  const t = privacyStrings(locale);

  return { path: `${locale}/privacy`, card: { locale, eyebrow: t.eyebrow, title: t.heading, detail: shorten(t.intro, DETAIL_MAX) } };
}

function countryCard(locale: Locale, code: string, site: SiteData): ShareCardPage {
  const t = countryPageStrings(locale);
  const view = countryView(code, site, locale);
  const name = countryName(locale, code);
  const methods = new Intl.ListFormat(t.numbers).format(view.methods.slice(0, 3).map((method) => t.inline(method.key, method.name)));

  return {
    path: `${locale}${countryPath(code)}`,
    card: { locale, eyebrow: t.count(view.services.length), title: t.heading(t.inCountry(code, name)), detail: shorten(t.intro(view.services.length, methods), DETAIL_MAX) },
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
      detail: shorten(summary, DETAIL_MAX),
      ...(logo === undefined ? {} : { logo }),
      profile: providerProfile(locale, provider, site),
    },
  };
}
