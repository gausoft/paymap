import type { Dataset } from './dataset-types';
import { checkDataset } from './check-dataset';
import { loadDataset } from './load-dataset';
import type { LogoVariant } from '../schema/logo';
import type { BadgeLogo, Lookups, SiteData } from './site-types';

/** Repository root to read data from. `PAYMAP_DATA_ROOT` points a build at another copy, for previews. */
export function dataRoot(): string {
  return process.env['PAYMAP_DATA_ROOT'] ?? process.cwd();
}

let cached: SiteData | undefined;

/** Site data of this build, loaded once and shared by every page. */
export function currentSite(): SiteData {
  cached ??= loadSite(dataRoot());

  return cached;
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
    glossary: dataset.glossary.map(({ group }) => group),
    reference: { countries: dataset.countries, places: dataset.places, brands: dataset.brands, regulators: dataset.regulators },
  };
}

function lookups(dataset: Dataset): Lookups {
  return {
    currencies: new Map(dataset.countries.map((country) => [country.code, country.currency])),
    brands: new Map(dataset.brands.map((brand) => [brand.id, brand.name])),
    regulators: new Map(dataset.regulators.map((regulator) => [regulator.id, regulator.name])),
    regulatorCountries: new Map(dataset.regulators.map((regulator) => [regulator.id, regulator.countries])),
    registers: new Map(dataset.registers.map(({ register }) => [register.source_url, { name: register.register, asOf: register.as_of }])),
    unions: new Map(dataset.countries.flatMap((country) => (country.monetary_union === undefined ? [] : [[country.code, country.monetary_union] as const]))),
    marks: new Map(dataset.logos.filter((logo) => logo.variant === 'mark').map((logo) => [logo.provider, `/${logo.file}`])),
    roundMarks: new Set(dataset.logos.filter((logo) => logo.variant === 'mark' && logo.shape === 'round').map((logo) => logo.provider)),
    brandBadges: badgeLogos(dataset.brandLogos.map((logo) => ({ ...logo, owner: logo.brand }))),
    methodBadges: badgeLogos(dataset.methodLogos.map((logo) => ({ ...logo, owner: logo.kind }))),
  };
}

/** One badge logo per owner: the square mark when there is one, the logo with the name otherwise. */
function badgeLogos<K>(logos: ReadonlyArray<{ owner: K; variant: LogoVariant; file: string }>): Map<K, BadgeLogo> {
  const badges = new Map<K, BadgeLogo>();

  for (const logo of logos) {
    if (logo.variant === 'mark' || !badges.has(logo.owner)) {
      badges.set(logo.owner, { src: `/${logo.file}`, wide: logo.variant === 'wordmark' });
    }
  }

  return badges;
}
