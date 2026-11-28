import { rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * Cloudflare answers a missing address with the nearest `404.html` up its path, and does not look for
 * `404/index.html`. Astro writes each language's page as the latter, so this moves it to the former:
 * `/fr/nope` then gets the French page, `/en/nope` the English one.
 */
export function localizedNotFound(locales) {
  return {
    name: 'localized-not-found',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        for (const locale of locales) {
          const folder = fileURLToPath(new URL(`${locale}/404/`, dir));
          const file = fileURLToPath(new URL(`${locale}/404.html`, dir));

          await rename(`${folder}index.html`, file);
          await rm(folder, { recursive: true });
        }
      },
    },
  };
}
