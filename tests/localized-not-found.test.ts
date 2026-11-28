import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { localizedNotFound } from '../scripts/localized-not-found.mjs';

let output = '';

afterEach(async () => {
  await rm(output, { recursive: true, force: true });
});

describe('localizedNotFound', () => {
  it('turns each language page into a 404.html next to its folder', async () => {
    output = await mkdtemp(join(tmpdir(), 'paymap-404-'));
    await mkdir(join(output, 'fr', '404'), { recursive: true });
    await mkdir(join(output, 'en', '404'), { recursive: true });
    await writeFile(join(output, 'fr', '404', 'index.html'), 'french');
    await writeFile(join(output, 'en', '404', 'index.html'), 'english');

    const integration = localizedNotFound();
    integration.hooks['astro:config:done']({ config: { i18n: { locales: ['en', 'fr'] } } });
    await integration.hooks['astro:build:done']({ dir: pathToFileURL(`${output}/`) });

    expect(await readFile(join(output, 'fr', '404.html'), 'utf8')).toBe('french');
    expect(await readFile(join(output, 'en', '404.html'), 'utf8')).toBe('english');
    await expect(stat(join(output, 'fr', '404'))).rejects.toThrow();
  });

  it('fails with the language name when its page was not built', async () => {
    output = await mkdtemp(join(tmpdir(), 'paymap-404-'));

    const integration = localizedNotFound();
    integration.hooks['astro:config:done']({ config: { i18n: { locales: ['fr'] } } });

    await expect(integration.hooks['astro:build:done']({ dir: pathToFileURL(`${output}/`) })).rejects.toThrow('"fr"');
  });
});
