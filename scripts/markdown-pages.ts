import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import type { AstroIntegration } from 'astro';

import { markdownPath } from '../src/lib/markdown-path';
import { pageMarkdown } from '../src/lib/page-markdown';

/** A page asks for its Markdown copy by announcing it in its head. */
const ANNOUNCEMENT = 'type="text/markdown"';

/** Writes, next to the built site, the Markdown copy of every page that announces one. */
export function markdownPages(): AstroIntegration {
  let site = '';

  return {
    name: 'markdown-pages',
    hooks: {
      'astro:config:done': ({ config }) => {
        site = config.site ?? '';
      },
      'astro:build:done': async ({ dir, logger }) => {
        const count = await writeCopies(fileURLToPath(dir), site);

        logger.info(`${count} Markdown copies written`);
      },
    },
  };
}

async function writeCopies(root: string, site: string): Promise<number> {
  const files = await readdir(root, { recursive: true });
  let count = 0;

  for (const file of files.filter((name) => name.endsWith('index.html'))) {
    const html = await readFile(join(root, file), 'utf8');

    if (!html.includes(ANNOUNCEMENT)) {
      continue;
    }

    const folder = relative(root, join(root, file, '..')).split(sep).join('/');
    const pathname = `/${folder}`;

    await writeFile(join(root, markdownPath(pathname)), pageMarkdown(html, new URL(pathname, site).href));
    count += 1;
  }

  return count;
}
