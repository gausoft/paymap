import { fileURLToPath } from 'node:url';

import { collectWatchedPages } from '../src/lib/watch-collect';
import { compareReading } from '../src/lib/watch-compare';
import { loadDataset } from '../src/lib/load-dataset';
import { readPage } from '../src/lib/watch-fetch';
import { renderReport } from '../src/lib/watch-report';
import { loadCachedText, loadSnapshots, saveRun } from '../src/lib/watch-snapshots';
import type { Finding } from '../src/lib/watch-types';

const root = fileURLToPath(new URL('..', import.meta.url));
const PAUSE_MS = 1_500;

const only = process.argv.find((arg) => arg.startsWith('--provider='))?.slice('--provider='.length);
const dryRun = process.argv.includes('--no-save');
const today = new Date().toISOString().slice(0, 10);

const { dataset, issues } = loadDataset(root);

if (issues.length > 0) {
  console.error('The dataset has issues, run `npm run validate` first.');
  process.exit(1);
}

const pages = collectWatchedPages(dataset, only);
const snapshots = loadSnapshots(root);
const findings: Finding[] = [];

for (const [index, page] of pages.entries()) {
  if (index > 0) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

  console.error(`[${index + 1}/${pages.length}] ${page.url}`);

  const reading = await readPage(page.url);

  findings.push(compareReading(page, reading, snapshots[page.url], loadCachedText(root, page.url)));
}

if (!dryRun) saveRun(root, snapshots, findings, today);

console.log(renderReport(findings, today));
