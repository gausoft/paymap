import { join } from 'node:path';

import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

import { localizedNotFound } from './scripts/localized-not-found.mjs';
import { markdownPages } from './scripts/markdown-pages';
import { dataRoot as currentDataRoot, loadSite } from './src/lib/site-data';
import { lastmodByUrl } from './src/lib/sitemap-lastmod';

/** Logos are checked under the data root, so the site serves the static files of that same root. */
const dataRoot = process.env.PAYMAP_DATA_ROOT;

const site = 'https://paymap.africa';

/** The bare address redirects to a language home, so it stays out of the sitemap. */
const isLanguagePicker = (page) => page === `${site}/`;

/** The contribution forms are tools, not content: they are not indexed. */
const isContributionForm = (page) => /\/contribute(\/|$)/.test(new URL(page).pathname);

/** The assistant panel is a piece of page fetched by the floating button. */
const isFragment = (page) => /\/assistant-panel$/.test(new URL(page).pathname);

/** Dates come from the records, never from the build time: a page without a record date has no lastmod. */
const { published, glossary } = loadSite(currentDataRoot());
const lastmods = lastmodByUrl(site, ['en', 'fr'], published, glossary);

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
      filter: (page) => !isLanguagePicker(page) && !isContributionForm(page) && !isFragment(page),
      serialize: (item) => {
        const lastmod = lastmods.get(item.url);

        return lastmod === undefined ? item : { ...item, lastmod };
      },
      i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } },
    }),
    localizedNotFound(),
    markdownPages(),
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
