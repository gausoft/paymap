import { readdirSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { isLive } from '../src/lib/live-pages';

/** Built for a script or an error, never reached by a link of the menu. */
const UNLINKED = new Set(['/404', '/assistant-panel']);

/** Every page of a locale as a path, `/countries/[country]` read as `/countries/example`. */
const ROUTES = (readdirSync('src/pages/[locale]', { recursive: true }) as string[])
  .filter((file) => file.endsWith('.astro'))
  .map((file) => `/${file.replace(/\.astro$/, '').replace(/(^|\/)index$/, '').replace(/\[\w+\]/g, 'example')}`)
  .filter((route) => !UNLINKED.has(route));

describe('isLive', () => {
  it.each(ROUTES)('knows %s, so its language switch works', (route) => {
    expect(isLive(route)).toBe(true);
    expect(isLive(`/fr${route}`)).toBe(true);
  });

  it('keeps the pages that are built', () => {
    expect(isLive('/')).toBe(true);
    expect(isLive('/fr')).toBe(true);
    expect(isLive('/providers')).toBe(true);
    expect(isLive('/fr/providers/')).toBe(true);
    expect(isLive('/fr/countries')).toBe(true);
    expect(isLive('/en/glossary#webhook')).toBe(true);
    expect(isLive('/fr/privacy')).toBe(true);
    expect(isLive('/contribute')).toBe(true);
    expect(isLive('/fr/contribute/report?provider=some-provider')).toBe(true);
    expect(isLive('/fr/contribute/experience?service=some-provider')).toBe(true);
    expect(isLive('/en/providers/some-provider')).toBe(true);
    expect(isLive('/fr/providers/some-provider')).toBe(true);
  });

  it('turns off the pages that are not built yet', () => {
    expect(isLive('/compare')).toBe(false);
    expect(isLive('/fr/method')).toBe(false);
    expect(isLive('/method#transparency-index')).toBe(false);
  });

  it('takes absolute URLs as live', () => {
    expect(isLive('https://github.com/example/repo/issues/new')).toBe(true);
  });
});
