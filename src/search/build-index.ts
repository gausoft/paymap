import { countryName } from '../i18n/country-names';
import { LOCALES, type Locale } from '../i18n/locales';
import { catalogueStrings, providerStrings } from '../i18n/translate';
import { describesCollection } from '../lib/offer-match';
import { ownRegulators } from '../lib/own-licences';
import { FAMILIES, METHOD_KINDS } from '../schema/constants';
import type { Provider } from '../schema/provider';
import type { SearchReference } from '../lib/site-types';
import { FEATURES } from './features';
import { phrase } from './text';
import type { SearchEntity, SearchIndex, SearchProvider } from './types';
import { ABILITIES, CURRENCY_WORDS, FAMILY_WORDS, METHOD_WORDS, SECTIONS, ZONES } from './vocabulary';

const LICENCE_LABEL: Readonly<Record<Locale, (regulator: string) => string>> = { en: (regulator) => `${regulator} licence`, fr: (regulator) => `Agrément ${regulator}` };

export interface SearchIndexInput {
  readonly locale: Locale;
  readonly providers: readonly Provider[];
  readonly reference: SearchReference;
}

/** Everything the search knows, for one locale. Words of every language are accepted on every page. */
export function buildSearchIndex(input: SearchIndexInput): SearchIndex {
  return {
    entities: [
      ...providerEntities(input),
      ...countryEntities(input),
      ...zoneEntities(input),
      ...brandEntities(input),
      ...methodEntities(input.locale),
      ...currencyEntities(input.providers),
      ...familyEntities(input.locale),
      ...abilityEntities(input.locale),
      ...featureEntities(input.locale),
      ...sdkEntities(input.providers),
      ...regulatorEntities(input),
      ...sectionEntities(input.locale),
    ],
    providers: input.providers.map((provider) => searchProvider(provider, input.locale)),
  };
}

function providerEntities({ providers }: SearchIndexInput): SearchEntity[] {
  return providers.map((provider) => entity('provider', provider.slug, provider.name, [provider.name, provider.slug]));
}

function countryEntities({ reference: { countries, places }, locale }: SearchIndexInput): SearchEntity[] {
  return countries.map(({ code }) => {
    const aliases = places.filter((place) => place.country === code).flatMap((place) => place.aliases);

    return named('country', code, countryName(locale, code), [code, ...LOCALES.map((language) => countryName(language, code))], aliases);
  });
}

function zoneEntities({ reference: { countries }, locale }: SearchIndexInput): SearchEntity[] {
  return ZONES.map((zone) => ({
    ...entity('zone', zone.id, zone.label[locale], zone.words),
    countries: countries.filter((country) => country.monetary_union === zone.id).map((country) => country.code),
  }));
}

function brandEntities({ reference: { brands } }: SearchIndexInput): SearchEntity[] {
  return brands.map((brand) => named('brand', brand.id, brand.name, [brand.name, brand.id], [...(brand.former_names ?? []), ...(brand.nicknames ?? [])]));
}

function methodEntities(locale: Locale): SearchEntity[] {
  return METHOD_KINDS.map((kind) => entity('method', kind, providerStrings(locale).methods[kind], [...LOCALES.map((language) => providerStrings(language).methods[kind]), ...(METHOD_WORDS[kind] ?? [])]));
}

function currencyEntities(providers: readonly Provider[]): SearchEntity[] {
  const codes = new Set(providers.flatMap(({ coverage }) => coverage.flatMap((entry) => entry.currencies)));

  return [...codes].sort().map((code) => entity('currency', code, code, [code, ...(CURRENCY_WORDS[code] ?? [])]));
}

function familyEntities(locale: Locale): SearchEntity[] {
  return FAMILIES.map((family) => {
    const labels = LOCALES.flatMap((language) => Object.values(catalogueStrings(language).families[family]));

    return entity('family', family, catalogueStrings(locale).families[family].one, [...labels, ...(FAMILY_WORDS[family] ?? [])]);
  });
}

function abilityEntities(locale: Locale): SearchEntity[] {
  return ABILITIES.map((ability) => entity('ability', ability.id, ability.label[locale], ability.words));
}

function featureEntities(locale: Locale): SearchEntity[] {
  return FEATURES.map((feature) => ({ ...entity('feature', feature.id, feature.label[locale], feature.words), section: feature.section }));
}

/** One entry per language of an official SDK, read from the records: a new language needs no declaration. */
function sdkEntities(providers: readonly Provider[]): SearchEntity[] {
  const languages = new Set(providers.flatMap((provider) => provider.integration.official_sdks?.value ?? []));

  return [...languages].sort().map((language) => ({ ...entity('feature', sdkId(language), `SDK ${language}`, [language, `sdk ${language}`, `${language} sdk`]), section: 'integration' as const }));
}

/** A regulator finds the providers holding one of its licences. */
function regulatorEntities({ reference: { regulators }, providers, locale }: SearchIndexInput): SearchEntity[] {
  const named = new Set(providers.flatMap((provider) => ownRegulators(provider)));

  return regulators
    .filter((regulator) => named.has(regulator.id))
    .map((regulator) => ({ ...entity('feature', regulatorId(regulator.id), LICENCE_LABEL[locale](regulator.id.toUpperCase()), [regulator.id, regulator.name, `agréé ${regulator.id}`, `agrément ${regulator.id}`, `licence ${regulator.id}`]), section: 'licences' as const }));
}

function sectionEntities(locale: Locale): SearchEntity[] {
  return SECTIONS.map((section) => ({ ...entity('section', section.id, section.label[locale], section.words), section: section.id }));
}

function entity(kind: SearchEntity['kind'], key: string, label: string, words: readonly string[]): SearchEntity {
  return { id: `${kind}:${key}`, kind, label, words: [...new Set(words.map(phrase))] };
}

/** An entity also known by other names, which the results spell out. */
function named(kind: SearchEntity['kind'], key: string, label: string, words: readonly string[], aliases: readonly string[]): SearchEntity {
  return { ...entity(kind, key, label, [...words, ...aliases]), aliases: aliases.map(phrase) };
}

function searchProvider(provider: Provider, locale: Locale): SearchProvider {
  const facts = [
    ...provider.families.map((family) => `family:${family}`),
    ...FEATURES.filter((feature) => feature.test(provider)).map((feature) => `feature:${feature.id}`),
    ...(provider.integration.official_sdks?.value ?? []).map((language) => `feature:${sdkId(language)}`),
    ...ownRegulators(provider).map((regulator) => `feature:${regulatorId(regulator)}`),
  ];

  const details = Object.fromEntries(FEATURES.flatMap(({ id, test, detail }) => (detail !== undefined && test(provider) ? [[`feature:${id}`, detail(provider)[locale]]] : [])));

  return { slug: provider.slug, name: provider.name, facts: [...new Set(facts)], details, rows: provider.coverage.map(searchRow) };
}

/** What one coverage entry states. Its methods count only when it may describe collection, as in the catalogue. */
function searchRow(entry: Provider['coverage'][number]): SearchProvider['rows'][number] {
  const methods = describesCollection(entry) ? entry.methods.flatMap((method) => [`method:${method.kind}`, ...(method.brand === undefined ? [] : [`brand:${method.brand}`])]) : [];
  const abilities = [...(entry.collection === true ? ['ability:collect'] : []), ...(entry.payout === true ? ['ability:payout'] : [])];

  return { country: entry.country, facts: [...new Set([...methods, ...abilities, ...entry.currencies.map((code) => `currency:${code}`)])] };
}

function sdkId(language: string): string {
  return `sdk-${phrase(language).replace(/ /g, '-')}`;
}

function regulatorId(regulator: string): string {
  return `regulator-${regulator}`;
}
