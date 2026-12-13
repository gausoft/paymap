import { feeRules } from '../lib/fee-quote';
import { offerKeys } from '../lib/offer-match';
import type { SearchReference } from '../lib/site-types';
import type { Provider } from '../schema/provider';
import type { SearchEntity } from '../search/types';
import { CONDITIONS } from './conditions';
import type { ReadingReference } from './read-types';
import type { AssistantService, ConditionAnswers } from './types';

/**
 * The services the assistant reads, from verified providers only. Built once with the site, then
 * shipped to the browser: the assistant needs no server.
 */
export function assistantServices(providers: readonly Provider[]): AssistantService[] {
  return providers.filter((provider) => provider.status === 'verified').map(assistantService);
}

function assistantService(provider: Provider): AssistantService {
  const offers = offerKeys(provider);
  const countries = [...new Set(offers.map((offer) => offer.split(':')[0] ?? ''))].filter((country) => country !== '');

  return {
    slug: provider.slug,
    name: provider.name,
    offers,
    fees: feeRules(provider),
    answers: Object.fromEntries(countries.map((country) => [country, countryAnswers(provider, country)])),
  };
}

function countryAnswers(provider: Provider, country: string): ConditionAnswers {
  const entries = CONDITIONS.map((condition) => [condition.id, condition.answer(provider, country)] as const);

  return Object.fromEntries(entries) as ConditionAnswers;
}

/** What reading a message needs, from the search entities of one locale and the reference data. */
export function readingReference(entities: readonly SearchEntity[], reference: SearchReference): ReadingReference {
  return {
    entities,
    // A card scheme brand (Visa) is a brand of the `card` method.
    brandKinds: Object.fromEntries(reference.brands.map((brand) => [brand.id, brand.kind === 'card_scheme' ? 'card' : brand.kind])),
    brandCountries: Object.fromEntries(reference.brands.map((brand) => [brand.id, brand.countries ?? []])),
    currencies: Object.fromEntries(reference.countries.map((country) => [country.code, country.currency])),
  };
}
