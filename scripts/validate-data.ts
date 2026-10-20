import { fileURLToPath } from 'node:url';

import { checkDataset } from '../src/lib/check-dataset';
import { loadDataset } from '../src/lib/load-dataset';

const root = fileURLToPath(new URL('..', import.meta.url));

const { dataset, issues: schemaIssues } = loadDataset(root);
const issues = [...schemaIssues, ...checkDataset(dataset)];

for (const issue of issues) {
  console.error(`${issue.file} ${issue.path}: ${issue.message}`);
}

const drafts = dataset.providers.filter(({ provider }) => provider.status === 'draft').length;

if (issues.length > 0) {
  console.error(`\n${issues.length} issue(s) found.`);
  process.exit(1);
}

console.log(
  `OK: ${dataset.providers.length} providers (${drafts} draft), ` +
    `${dataset.countries.length} countries, ${dataset.currencies.length} currencies, ${dataset.brands.length} brands, ` +
    `${dataset.regulators.length} regulators.`,
);
