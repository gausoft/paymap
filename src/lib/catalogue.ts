import type { Provider } from '../schema/provider';
import { FAMILY_ORDER, TONES } from './catalogue-constants';
import type { CatalogueEntry, Family } from './catalogue-types';
import { offerKeys, opensToIndividuals } from './offer-match';
import { ownRegulators } from './own-licences';
import { normalise } from './search-match';
import { initial } from './site-format';

/**
 * Catalogue entries for verified providers, in the order they are given. `marks` maps a slug
 * to its square logo, `sheet` a slug to the provider page in the visitor's language, and
 * `roundMarks` lists the providers whose logo is a disc.
 */
export function catalogueEntries(
  providers: readonly Provider[],
  marks: ReadonlyMap<string, string>,
  sheet: (slug: string) => string,
  roundMarks: ReadonlySet<string> = new Set(),
): CatalogueEntry[] {
  return providers.map((provider) => ({
    slug: provider.slug,
    name: provider.name,
    href: sheet(provider.slug),
    initial: initial(provider.name),
    ...withMark(marks.get(provider.slug)),
    round: roundMarks.has(provider.slug),
    tone: badgeTone(provider.name),
    families: FAMILY_ORDER.filter((family) => provider.families.includes(family)),
    regulators: ownRegulators(provider),
    countries: new Set(provider.coverage.map((entry) => entry.country)).size,
    flags: [...new Set(provider.coverage.map((entry) => entry.country))],
    terms: normalise(provider.name),
    offers: offerKeys(provider),
    individuals: opensToIndividuals(provider),
  }));
}

/** Leaves the key out rather than setting it to `undefined`, as optional properties require. */
function withMark(mark: string | undefined): Pick<CatalogueEntry, 'mark'> {
  return mark === undefined ? {} : { mark };
}

/** Same name, same colour: the sum of the character codes picks one of the badge tones. */
export function badgeTone(name: string): number {
  let sum = 0;

  for (const character of name) {
    sum += character.codePointAt(0) ?? 0;
  }

  return sum % TONES;
}

/** Families that have at least one entry: a filter never leads to an empty list. */
export function catalogueFamilies(entries: readonly CatalogueEntry[]): Family[] {
  return FAMILY_ORDER.filter((family) => entries.some((entry) => entry.families.includes(family)));
}
