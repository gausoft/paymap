import type { Dataset } from './dataset-types';
import type { Vocabulary, VocabularyTerm } from './watch-facts-types';

/** Always recognised, whether or not the data cites them yet. */
const BASE_CURRENCIES = ['XOF', 'XAF', 'NGN', 'GHS', 'KES', 'ZAR', 'EUR', 'USD', 'MAD', 'EGP', 'TZS', 'UGX', 'RWF', 'GNF'];

/** A short name such as "OM" or "MTN" says too little on its own: below this length it is left out. */
const MIN_SHORT_NAME = 4;

/** Countries, methods and currencies the dataset knows, as the names to look for in a page. */
export function buildVocabulary(dataset: Pick<Dataset, 'countries' | 'currencies' | 'brands'>): Vocabulary {
  const codes = new Set([...BASE_CURRENCIES, ...dataset.currencies.map(({ code }) => code)]);

  return {
    currencies: [...codes].sort(),
    countries: dataset.countries.map((country) => term(`country: ${country.name_en}`, [country.name_en, country.name_fr])),
    methods: dataset.brands.map((brand) => term(`method: ${brand.name}`, [brand.name, shortName(brand.short_name), ...(brand.former_names ?? [])])),
  };
}

function term(label: string, names: Array<string | undefined>): VocabularyTerm {
  const kept = names.filter((name): name is string => name !== undefined && name.length > 0);

  return { label, names: [...new Set(kept)] };
}

function shortName(name: string | undefined): string | undefined {
  return name !== undefined && name.length >= MIN_SHORT_NAME ? name : undefined;
}
