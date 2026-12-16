import { CATALOGUE_EN } from './catalogue-en';
import { CATALOGUE_FR } from './catalogue-fr';
import type { CatalogueStrings } from './catalogue-types';
import { CONTRIBUTE_EN } from './contribute-en';
import { CONTRIBUTE_FR } from './contribute-fr';
import type { ContributeStrings } from './contribute-types';
import { COUNTRY_PAGE_EN } from './country-page-en';
import { COUNTRY_PAGE_FR } from './country-page-fr';
import type { CountryPageStrings } from './country-page-types';
import { DATA_FR } from './data-fr';
import { GLOSSARY_EN } from './glossary-en';
import { GLOSSARY_FR } from './glossary-fr';
import type { GlossaryStrings } from './glossary-types';
import { HOME_EN } from './home-en';
import { HOME_FR } from './home-fr';
import type { HomeStrings } from './home-types';
import { PRIVACY_EN } from './privacy-en';
import { PRIVACY_FR } from './privacy-fr';
import type { PrivacyStrings } from './privacy-types';
import { PROVIDER_EN } from './provider-en';
import { PROVIDER_FR } from './provider-fr';
import type { ProviderStrings } from './provider-types';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales';
import { UI_EN } from './ui-en';
import { UI_FR } from './ui-fr';
import type { UiStrings } from './ui-types';

const DICTIONARIES: Record<Locale, UiStrings> = { en: UI_EN, fr: UI_FR };
const HOME: Record<Locale, HomeStrings> = { en: HOME_EN, fr: HOME_FR };
const CATALOGUE: Record<Locale, CatalogueStrings> = { en: CATALOGUE_EN, fr: CATALOGUE_FR };
const CONTRIBUTE: Record<Locale, ContributeStrings> = { en: CONTRIBUTE_EN, fr: CONTRIBUTE_FR };
const COUNTRY_PAGE: Record<Locale, CountryPageStrings> = { en: COUNTRY_PAGE_EN, fr: COUNTRY_PAGE_FR };
const GLOSSARY: Record<Locale, GlossaryStrings> = { en: GLOSSARY_EN, fr: GLOSSARY_FR };
const PRIVACY: Record<Locale, PrivacyStrings> = { en: PRIVACY_EN, fr: PRIVACY_FR };
const PROVIDER: Record<Locale, ProviderStrings> = { en: PROVIDER_EN, fr: PROVIDER_FR };

/** Interface strings for a locale. */
export function ui(locale: Locale): UiStrings {
  return DICTIONARIES[locale];
}

/** Home page strings for a locale. */
export function homeStrings(locale: Locale): HomeStrings {
  return HOME[locale];
}

/** Catalogue page strings for a locale. */
export function catalogueStrings(locale: Locale): CatalogueStrings {
  return CATALOGUE[locale];
}

/** Contribution form strings for a locale. */
export function contributeStrings(locale: Locale): ContributeStrings {
  return CONTRIBUTE[locale];
}

/** Country page strings for a locale. */
export function countryPageStrings(locale: Locale): CountryPageStrings {
  return COUNTRY_PAGE[locale];
}

/** Glossary page strings for a locale. */
export function glossaryStrings(locale: Locale): GlossaryStrings {
  return GLOSSARY[locale];
}

/** Privacy page strings for a locale. */
export function privacyStrings(locale: Locale): PrivacyStrings {
  return PRIVACY[locale];
}

/** Provider sheet strings for a locale. */
export function providerStrings(locale: Locale): ProviderStrings {
  return PROVIDER[locale];
}

/** Free text from provider data in a locale. Data is written in English; a text without a French version stays in English. */
export function dataText(locale: Locale, text: string): string {
  return locale === 'fr' && Object.hasOwn(DATA_FR, text) ? (DATA_FR[text] ?? text) : text;
}

/** Locale of a request path: `/fr/...` is French, `/en/...` English, anything else the default. */
export function localeOf(pathname: string): Locale {
  const first = pathname.split('/')[1] ?? '';

  return isLocale(first) ? first : DEFAULT_LOCALE;
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Site path in a locale: every page carries its language (`/en`, `/fr/providers`). Absolute URLs and anchors are returned unchanged. */
export function localePath(locale: Locale, path: string): string {
  if (!path.startsWith('/')) {
    return path;
  }

  return path === '/' ? `/${locale}` : `/${locale}${path}`;
}

/** The same page in another locale. A path without language is taken as the bare page. */
export function switchLocale(pathname: string, target: Locale): string {
  const first = pathname.split('/')[1] ?? '';
  const bare = isLocale(first) ? pathname.slice(first.length + 1) : pathname;

  return localePath(target, bare === '' || bare === '/' ? '/' : bare);
}
