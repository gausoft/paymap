import { join } from 'node:path';

import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import { localizedNotFound } from './scripts/localized-not-found.mjs';

/** Logos are checked under the data root, so the site serves the static files of that same root. */
const dataRoot = process.env.PAYMAP_DATA_ROOT;

const site = 'https://paymap.africa';

/** The bare address only picks a language and is not indexed, so it stays out of the sitemap. */
const isLanguagePicker = (page) => page === `${site}/`;

export default defineConfig({
  site,
  output: 'static',
  ...(dataRoot === undefined ? {} : { publicDir: join(dataRoot, 'public') }),
  trailingSlash: 'never',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'fr'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
  integrations: [
    sitemap({
      filter: (page) => !isLanguagePicker(page),
      i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } },
    }),
    localizedNotFound(['en', 'fr']),
  ],
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Newsreader',
      cssVariable: '--display',
      weights: [400, 500, 600],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
      options: { experimental: { variableAxis: { opsz: [['6', '72']] } } },
    },
    {
      provider: fontProviders.google(),
      name: 'Hanken Grotesk',
      cssVariable: '--ui',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'DM Mono',
      cssVariable: '--mono',
      weights: [400, 500],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
});
