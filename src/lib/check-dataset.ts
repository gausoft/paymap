import type { Provider } from '../schema/provider';
import { checkFeeCoverage } from './check-fee-coverage';
import { checkGlossary } from './check-glossary';
import { checkLicencesAgainstRegisters } from './check-licences';
import { checkBrandLogos, checkLogos, checkMethodLogos, checkProviderMarks } from './check-logos';
import { checkReferenceData, reporter } from './check-reference-data';
import { checkReadableLinks } from './check-readable-links';
import { checkReferences } from './check-references';
import { checkSources } from './check-sources';
import type { Dataset, Issue, KnownIds, Report } from './dataset-types';

/** Cross-file checks the schema alone cannot express. */
export function checkDataset(dataset: Dataset): Issue[] {
  const known = collectKnownIds(dataset);
  const issues: Issue[] = [];

  checkReferenceData(dataset, known, issues);
  checkLogos(dataset.logos, known, issues);
  checkBrandLogos(dataset.brandLogos, known, issues);
  checkMethodLogos(dataset.methodLogos, issues);

  checkGlossary(dataset.glossary, (file) => reporter(issues, file));

  for (const { file, group } of dataset.glossary) checkReadableLinks(group, reporter(issues, file));
  for (const { file, register } of dataset.registers) checkReadableLinks(register, reporter(issues, file));

  for (const { file, provider } of dataset.providers) {
    const report = reporter(issues, file);

    checkSlug(file, provider, report);
    checkProviderMarks(dataset.logos, provider, report);
    checkSources(provider, report);
    checkReadableLinks(provider, report);
    checkReferences(provider, { known, report });
    checkFeeCoverage(provider, report);
    checkLicencesAgainstRegisters(provider, dataset.registers, report);
  }

  return issues;
}

function collectKnownIds(dataset: Dataset): KnownIds {
  return {
    countries: new Set(dataset.countries.map((country) => country.code)),
    currencies: new Set(dataset.currencies.map((currency) => currency.code)),
    brands: new Set(dataset.brands.map((brand) => brand.id)),
    regulators: new Set(dataset.regulators.map((regulator) => regulator.id)),
    providers: new Set(dataset.providers.map(({ provider }) => provider.slug)),
  };
}

function checkSlug(file: string, provider: Provider, report: Report): void {
  if (!file.endsWith(`/${provider.slug}.json`) && !file.endsWith(`/${provider.slug}`)) {
    report('slug', `Slug "${provider.slug}" must match the file or folder name`);
  }
}
