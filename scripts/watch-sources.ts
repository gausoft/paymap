import { fileURLToPath } from 'node:url';

import { collectWatchedPages } from '../src/lib/watch-collect';
import { createFactExtractor } from '../src/lib/watch-facts';
import { inspectPage } from '../src/lib/watch-page';
import { loadDataset } from '../src/lib/load-dataset';
import { readPage } from '../src/lib/watch-fetch';
import { renderReport } from '../src/lib/watch-report';
import { loadSnapshots, REPORT_FILE, saveChangedUrls, saveReading, saveReport } from '../src/lib/watch-snapshots';
import type { Finding } from '../src/lib/watch-types';
import { buildVocabulary } from '../src/lib/watch-vocabulary';

const root = fileURLToPath(new URL('..', import.meta.url));
const PAUSE_MS = 1_500;
/** Longer than the pause between pages: a confirming reading must not look like a retry loop. */
const CONFIRM_PAUSE_MS = 20_000;
/** Confirmations per run, about 10 minutes of pauses: the job has 45 minutes. A change past the cap waits for the next run. */
const MAX_CONFIRMATIONS = 30;

const only = process.argv.find((arg) => arg.startsWith('--provider='))?.slice('--provider='.length);
const dryRun = process.argv.includes('--no-save');
const today = new Date().toISOString().slice(0, 10);

const { dataset, issues } = loadDataset(root);

if (issues.length > 0) {
  console.error('The dataset has issues, run `npm run validate` first.');
  process.exit(1);
}

const pages = collectWatchedPages(dataset, only);

if (pages.length === 0) {
  console.error(only === undefined ? 'No source page found.' : `No source page for provider "${only}".`);
  process.exit(1);
}

const extract = createFactExtractor(buildVocabulary(dataset));
let snapshots = loadSnapshots(root);
const budget = { remaining: MAX_CONFIRMATIONS };
const findings: Finding[] = [];

for (const [index, page] of pages.entries()) {
  if (index > 0) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

  console.error(`[${index + 1}/${pages.length}] ${page.url}`);

  const previous = snapshots[page.url];
  const finding = await inspectPage({
    page,
    previous,
    extract,
    today,
    budget,
    read: readPage,
    pause: () => new Promise((resolve) => setTimeout(resolve, CONFIRM_PAUSE_MS)),
  });

  findings.push(finding);

  if (!dryRun) snapshots = saveReading(root, snapshots, finding, today);
}

const report = renderReport(findings, today);

if (!dryRun) {
  saveReport(root, report);
  saveChangedUrls(root, findings.filter((f) => f.verdict === 'changed').map((f) => f.page.url));
  console.error(`Report kept in ${REPORT_FILE}`);
}

console.log(report);
