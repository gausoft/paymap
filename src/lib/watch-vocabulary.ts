import type { Dataset } from './dataset-types';
import type { MethodKind } from './offer-types';
import type { Vocabulary, VocabularyTerm } from './watch-facts-types';
import { BRAND_ALIASES, COUNTRY_ALIASES, GENERIC_METHODS } from './watch-vocabulary-names';

/** Always recognised, whether or not the data cites them yet. */
const BASE_CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'ZAR', 'EUR', 'USD', 'MAD', 'EGP', 'TZS', 'UGX', 'RWF', 'GNF'];

/** A short name such as "OM" or "MTN" says too little on its own: below this length it is left out. */
const MIN_SHORT_NAME = 4;

/** Countries, methods and currencies the dataset knows, as the names to look for in a page. */
export function buildVocabulary(dataset: Pick<Dataset, 'countries' | 'currencies' | 'brands'>): Vocabulary {
  const codes = new Set([...BASE_CURRENCIES, ...dataset.currencies.map(({ code }) => code)]);

  return {
    currencies: [...codes].sort(),
    countries: dataset.countries.map((country) => term(`country: ${country.name_en}`, [country.name_en, country.name_fr, ...(COUNTRY_ALIASES[country.code] ?? [])])),
    methods: [...dataset.brands.map((brand) => brandTerm(brand)), ...genericMethods()],
  };
}

function brandTerm(brand: Dataset['brands'][number]): VocabularyTerm {
  return term(`method: ${brand.name}`, [brand.name, shortName(brand.short_name), ...(brand.former_names ?? []), ...(BRAND_ALIASES[brand.id] ?? [])]);
}

/** A generic method is labelled with the identifier of its kind, such as `method: bank_transfer`. */
function genericMethods(): VocabularyTerm[] {
  return (Object.entries(GENERIC_METHODS) as Array<[MethodKind, string[]]>).map(([kind, names]) => ({ ...term(`method: ${kind}`, names), anyCase: true }));
}

function term(label: string, names: Array<string | undefined>): VocabularyTerm {
  const kept = names.filter((name): name is string => name !== undefined && name.length > 0);

  return { label, names: [...new Set(kept)] };
}

function shortName(name: string | undefined): string | undefined {
  return name !== undefined && name.length >= MIN_SHORT_NAME ? name : undefined;
}
