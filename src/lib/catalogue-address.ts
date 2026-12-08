import { FAMILY_ORDER, SORTS } from './catalogue-constants';
import type { CatalogueQuery, Family } from './catalogue-types';
import { readWish, wishParam } from './offer-address';
import { parseProfile } from './offer-match';
import type { OfferWish } from './offer-types';
import { tidyWishes } from './offer-wishes';

/** No filter, the providers covering the most countries first: what the page shows without parameters. */
export const EMPTY_QUERY: CatalogueQuery = { family: null, text: '', sort: 'countries', wishes: [], profile: 'company' };

/**
 * The query an address carries, e.g. `?offer=CI.mobile_money.wave&offer=SN&profile=individual`.
 * Unknown values are dropped. `offers` tells whether the page has a filter for a family.
 */
export function readAddress(search: string, offers: (family: Family) => boolean): CatalogueQuery {
  const params = new URLSearchParams(search);
  const family = FAMILY_ORDER.find((value) => value === params.get('family')) ?? null;

  return {
    family: family !== null && offers(family) ? family : null,
    text: params.get('q') ?? '',
    sort: SORTS.find((value) => value === params.get('sort')) ?? EMPTY_QUERY.sort,
    wishes: tidyWishes([...params.getAll('offer').flatMap((value) => readWish(value) ?? []), ...olderWish(params)]),
    profile: parseProfile(params.get('profile')) ?? 'company',
  };
}

/** Links written before several pairs existed: `?country=CI&method=card`. */
function olderWish(params: URLSearchParams): OfferWish[] {
  const country = params.get('country');
  if (country === null) return [];

  const method = params.get('method');
  const wish = readWish(method === null ? country : `${country}.${method}`);

  return wish === null ? [] : [wish];
}

/** The address search for a query, `''` when nothing is chosen. Defaults are left out. */
export function addressSearch(query: CatalogueQuery): string {
  const params = new URLSearchParams();

  for (const wish of query.wishes) params.append('offer', wishParam(wish));
  if (query.profile === 'individual') params.set('profile', 'individual');
  if (query.family !== null) params.set('family', query.family);
  if (query.sort !== EMPTY_QUERY.sort) params.set('sort', query.sort);
  if (query.text.trim() !== '') params.set('q', query.text.trim());

  const search = params.toString();

  return search === '' ? '' : `?${search}`;
}
