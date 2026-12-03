import type { Dataset, Issue, KnownIds, ReferenceContext, Report } from './dataset-types';
import { BRANDS_FILE, COUNTRIES_FILE, CURRENCIES_FILE, PLACES_FILE, REGULATORS_FILE } from './data-paths';
import { requireCountry, requireCurrency, requireRegulator } from './require-known';

/** Reference lists and register snapshots: no duplicates, no dangling identifier. */
export function checkReferenceData(dataset: Dataset, known: KnownIds, issues: Issue[]): void {
  const context = (file: string): ReferenceContext => ({ known, report: reporter(issues, file) });

  reportDuplicates(dataset.countries.map(({ code }) => code), 'country code', context(COUNTRIES_FILE).report);
  reportDuplicates(dataset.currencies.map(({ code }) => code), 'currency code', context(CURRENCIES_FILE).report);
  reportDuplicates(dataset.brands.map(({ id }) => id), 'brand id', context(BRANDS_FILE).report);
  reportDuplicates(dataset.regulators.map(({ id }) => id), 'regulator id', context(REGULATORS_FILE).report);

  checkCountryCurrencies(dataset, context(COUNTRIES_FILE));
  checkListedCountries(dataset, context);
  checkRegisterReferences(dataset, context);
}

/** Collects issues for one file. */
export function reporter(issues: Issue[], file: string): Report {
  return (path, message) => {
    issues.push({ file, path, message });
  };
}

function reportDuplicates(ids: string[], label: string, report: Report): void {
  const seen = new Set<string>();

  ids.forEach((id, i) => {
    if (seen.has(id)) {
      report(String(i), `Duplicate ${label} "${id}"`);
    }
    seen.add(id);
  });
}

function checkCountryCurrencies(dataset: Dataset, ctx: ReferenceContext): void {
  dataset.countries.forEach((country, i) => requireCurrency(ctx, country.currency, `${i}.currency`));
}

function checkListedCountries(dataset: Dataset, context: (file: string) => ReferenceContext): void {
  const places = context(PLACES_FILE);
  reportDuplicates(dataset.places.map(({ country }) => country), 'country code', places.report);
  dataset.places.forEach((place, i) => requireCountry(places, place.country, `${i}.country`));

  const brands = context(BRANDS_FILE);
  const regulators = context(REGULATORS_FILE);

  dataset.brands.forEach((brand, i) => {
    brand.countries.forEach((code, j) => requireCountry(brands, code, `${i}.countries.${j}`));
  });

  dataset.regulators.forEach((regulator, i) => {
    regulator.countries.forEach((code, j) => requireCountry(regulators, code, `${i}.countries.${j}`));
  });
}

function checkRegisterReferences(dataset: Dataset, context: (file: string) => ReferenceContext): void {
  for (const { file, register } of dataset.registers) {
    const ctx = context(file);

    requireRegulator(ctx, register.regulator, 'regulator');
    register.entries.forEach((entry, i) => requireCountry(ctx, entry.country, `entries.${i}.country`));
  }
}
