import { access, rename, rmdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/**
 * Cloudflare serves the nearest `404.html` up the path, never `404/index.html`, which is how Astro writes
 * each language's page. This moves it, so `/fr/nope` gets the French page and `/en/nope` the English one.
 */
export function localizedNotFound() {
  let locales = [];

  return {
    name: 'localized-not-found',
    hooks: {
      'astro:config:done': ({ config }) => {
        locales = config.i18n?.locales ?? [];
      },
      'astro:build:done': async ({ dir }) => {
        for (const locale of locales) {
          const folder = fileURLToPath(new URL(`${locale}/404/`, dir));
          const file = fileURLToPath(new URL(`${locale}/404.html`, dir));

          await access(`${folder}index.html`).catch(() => {
            throw new Error(`localized-not-found: no 404 page was built for "${locale}"`);
          });

          await rename(`${folder}index.html`, file);
          await rmdir(folder);
        }
      },
    },
  };
}
