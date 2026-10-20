import type { Dataset } from './dataset-types';
import { checkDataset } from './check-dataset';
import { loadDataset } from './load-dataset';
import { CORRECTION_URL } from './site-links';
import type { Lookups, SiteData } from './site-types';

/** Repository root to read data from. `PAYMAP_DATA_ROOT` points a build at another copy, for previews. */
export function dataRoot(): string {
  return process.env['PAYMAP_DATA_ROOT'] ?? process.cwd();
}

/** Loads the data for the site. Invalid data stops the build: nothing unchecked is published. */
export function loadSite(root: string): SiteData {
  const { dataset, issues } = loadDataset(root);
  const problems = [...issues, ...checkDataset(dataset)];

  if (problems.length > 0) {
    const lines = problems.map((issue) => `${issue.file} ${issue.path}: ${issue.message}`);
    throw new Error(`Invalid data, run \`npm run validate\`:\n${lines.join('\n')}`);
  }

  return selectSite(dataset);
}

/** Verified providers, sorted by name. Drafts are never shown, only counted. */
export function selectSite(dataset: Dataset): SiteData {
  const providers = dataset.providers.map(({ provider }) => provider);
  const published = providers
    .filter((provider) => provider.status === 'verified')
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  const covered = new Set(published.flatMap((provider) => provider.coverage.map((entry) => entry.country)));

  return {
    published,
    draftCount: providers.length - published.length,
    countriesCovered: covered.size,
    countriesInScope: dataset.countries.length,
    scope: dataset.countries.map((country) => country.code),
    lookups: lookups(dataset),
  };
}

function lookups(dataset: Dataset): Lookups {
  return {
    countries: new Map(dataset.countries.map((country) => [country.code, country.name_en])),
    brands: new Map(dataset.brands.map((brand) => [brand.id, brand.name])),
    regulators: new Map(dataset.regulators.map((regulator) => [regulator.id, regulator.name])),
  };
}

/** Prefilled correction form for one provider. */
export function correctionUrl(slug: string): string {
  const title = encodeURIComponent(`[Correction] ${slug}`);

  return `${CORRECTION_URL}&title=${title}&provider=${encodeURIComponent(slug)}`;
}
