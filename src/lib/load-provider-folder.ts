import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { LoadContext } from './load-types';
import { PROVIDER_PARTS, SHEET_PART } from './provider-parts';

/**
 * A provider sheet written as a folder, put back together as the one object the schema describes.
 * Problems (unreadable file, unknown file, a key written twice) are reported against the file concerned.
 */
export function readProviderFolder(ctx: LoadContext, dir: string): Record<string, unknown> | undefined {
  const names = readdirSync(join(ctx.root, dir)).filter((name) => name.endsWith('.json')).sort();
  const sheet: Record<string, unknown> = {};
  let complete = names.includes(SHEET_PART);

  if (!complete) {
    ctx.issues.push({ file: dir, path: '', message: `Missing "${SHEET_PART}"` });
  }

  for (const name of names) {
    const layout = PROVIDER_PARTS[name];

    if (layout === undefined) {
      ctx.issues.push({ file: `${dir}/${name}`, path: '', message: `Unknown file: a provider folder holds only ${Object.keys(PROVIDER_PARTS).join(', ')}` });
      complete = false;
      continue;
    }

    const value = readPart(ctx, `${dir}/${name}`);

    if (value === undefined) {
      complete = false;
      continue;
    }

    if (layout.kind === 'translations') {
      complete = isTranslationTable(ctx, `${dir}/${name}`, value.value) && complete;
      continue;
    }

    const entries = layout.kind === 'value' ? { [layout.key]: value.value } : keysOf(ctx, `${dir}/${name}`, value.value, layout.keys);

    if (entries === undefined) {
      complete = false;
      continue;
    }

    for (const [key, entry] of Object.entries(entries)) {
      sheet[key] = entry;
    }
  }

  return complete ? sheet : undefined;
}

/** The parsed JSON wrapped in an object, so a file holding `null` is not mistaken for a failure. */
function readPart(ctx: LoadContext, file: string): { value: unknown } | undefined {
  try {
    return { value: JSON.parse(readFileSync(join(ctx.root, file), 'utf8')) };
  } catch (error) {
    ctx.issues.push({ file, path: '', message: `Cannot read file: ${error instanceof Error ? error.message : String(error)}` });
    return undefined;
  }
}

/** The object of a multi-key file, once checked to hold only the keys that file may hold. */
function keysOf(ctx: LoadContext, file: string, value: unknown, allowed: readonly string[]): Record<string, unknown> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    ctx.issues.push({ file, path: '', message: 'Must be an object' });
    return undefined;
  }

  const stray = Object.keys(value).filter((key) => !allowed.includes(key));

  for (const key of stray) {
    ctx.issues.push({ file, path: key, message: `"${key}" belongs to another file of the folder (this one holds ${allowed.join(', ')})` });
  }

  return stray.length === 0 ? (value as Record<string, unknown>) : undefined;
}

/** A translation file is an object of English text to non-empty French text. */
function isTranslationTable(ctx: LoadContext, file: string, value: unknown): boolean {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    ctx.issues.push({ file, path: '', message: 'Must be an object of English text to French text' });
    return false;
  }

  const empty = Object.entries(value).filter(([, french]) => typeof french !== 'string' || french.trim() === '');

  for (const [english] of empty) {
    ctx.issues.push({ file, path: english, message: 'The French text must be a non-empty string' });
  }

  return empty.length === 0;
}
