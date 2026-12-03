import { normalise } from '../lib/search-match';
import { webAddress } from './web-address';

/** The entry whose name is the one typed, whatever its case, accents, spaces or punctuation. */
export function listedUnder<T extends { readonly name: string }>(typed: string, listed: readonly T[]): T | undefined {
  const key = nameKey(typed);

  return key === '' ? undefined : listed.find(({ name }) => nameKey(name) === key);
}

/** Site name of an address, without `www.`, as shown in a recap. */
export function siteName(typed: string): string {
  const address = webAddress(typed);

  return address === null ? typed : new URL(address).hostname.replace(/^www\./, '');
}

/** An address as shown in a recap: `example.com/pricing`. */
export function shortAddress(typed: string): string {
  const address = webAddress(typed);

  return address === null ? typed : `${siteName(typed)}${new URL(address).pathname.replace(/\/$/, '')}`;
}

function nameKey(name: string): string {
  return normalise(name).replace(/[^\p{L}\p{N}]/gu, '');
}
