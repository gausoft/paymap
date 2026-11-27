import { fileURLToPath } from 'node:url';

import { loadDataset } from '../src/lib/load-dataset';
import { collectWatchedPages } from '../src/lib/watch-collect';
import { loadChangedUrls } from '../src/lib/watch-snapshots';
import { copyDate } from '../src/lib/wayback-url';
import { findCopyNear, saveCopy } from '../src/lib/wayback';

/**
 * Prints archive.org copies for cited pages, to fill `archived_url` in a record by hand.
 *   --find --provider=<slug>   closest existing copy to each page's observation date (no side effect)
 *   --save --provider=<slug>   take a fresh copy now of each page
 *   --save --changed           take a fresh copy of the pages the last watch run reported as changed
 */
const root = fileURLToPath(new URL('..', import.meta.url));
const PAUSE_MS = 15_000;

const flag = (name: string): string | undefined => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const save = process.argv.includes('--save');
const changedOnly = process.argv.includes('--changed');

const { dataset, issues } = loadDataset(root);

if (issues.length > 0) {
  console.error('The dataset has issues, run `npm run validate` first.');
  process.exit(1);
}

const changed = new Set(loadChangedUrls(root));
const pages = collectWatchedPages(dataset, flag('provider')).filter((page) => !changedOnly || changed.has(page.url));

if (pages.length === 0) {
  console.error('No page selected: give --provider=<slug>, or --changed after a watch run that found changes.');
  process.exit(1);
}

console.log('| cited by | page | copy | copy date | observed |\n|---|---|---|---|---|');

for (const [index, page] of pages.entries()) {
  const cited = page.cited_by.join(', ');
  let copy: string | undefined;

  if (save) {
    if (index > 0) await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));

    const result = await saveCopy(page.url);

    if (!result.ok) {
      console.log(`| ${cited} | ${page.url} | FAILED: ${result.reason} | | ${page.observed_at} |`);

      if (result.rateLimited) break;

      continue;
    }

    copy = result.copy;
  } else {
    copy = await findCopyNear(page.url, page.observed_at);
  }

  console.log(`| ${cited} | ${page.url} | ${copy ?? 'none'} | ${copy === undefined ? '' : copyDate(copy)} | ${page.observed_at} |`);
}
