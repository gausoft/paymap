import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { resolveTexts, type TextPart } from './load-texts';
import type { LoadContext } from './load-types';
import { FEES_DIR, FEES_LAYOUT, FEES_PART_FILE, PROVIDER_PARTS, SHEET_PART, wrapPart } from './provider-parts';

/**
 * A provider sheet written as a folder, put back together as the one object the schema describes.
 * Each text written in several languages is replaced by its English text before the schema is applied.
 * Problems (unreadable file, unknown file, a key written twice) are reported against the file concerned.
 */
export function readProviderFolder(ctx: LoadContext, dir: string): Record<string, unknown> | undefined {
  const names = readdirSync(join(ctx.root, dir)).filter((name) => name.endsWith('.json')).sort();
  const sheet: Record<string, unknown> = {};
  const verified = isVerified(ctx, dir);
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

    const entries = readPart(ctx, { file: `${dir}/${name}`, layout, verified });

    if (entries === undefined) {
      complete = false;
      continue;
    }

    for (const [key, entry] of Object.entries(entries)) {
      sheet[key] = entry;
    }
  }

  if (existsSync(join(ctx.root, dir, FEES_DIR))) {
    complete = readFeesByCountry(ctx, { dir, verified }, sheet) && complete;
  }

  return complete ? sheet : undefined;
}

/** The fees of a sheet written as `fees/<country>.json` files (`fees/ci.json`), one array of rows each, put back in country order. */
function readFeesByCountry(ctx: LoadContext, folder: { dir: string; verified: boolean }, sheet: Record<string, unknown>): boolean {
  const feesDir = `${folder.dir}/${FEES_DIR}`;
  let complete = true;

  if (sheet['fees'] !== undefined) {
    ctx.issues.push({ file: feesDir, path: '', message: `The fees are written twice: in "fees.json" and in the "${FEES_DIR}" folder` });
    complete = false;
  }

  if (!statSync(join(ctx.root, feesDir)).isDirectory()) {
    ctx.issues.push({ file: feesDir, path: '', message: 'Must be a folder of <country>.json files' });
    return false;
  }

  const rows: unknown[] = [];

  for (const name of readdirSync(join(ctx.root, feesDir)).sort()) {
    if (!FEES_PART_FILE.test(name)) {
      ctx.issues.push({ file: `${feesDir}/${name}`, path: '', message: 'Unknown file: the fees folder holds only <country>.json files (two lowercase letters, as ci.json)' });
      complete = false;
      continue;
    }

    const file = `${feesDir}/${name}`;
    const list = readPart(ctx, { file, layout: FEES_LAYOUT, verified: folder.verified })?.['fees'];

    if (!Array.isArray(list)) {
      if (list !== undefined) ctx.issues.push({ file, path: '', message: 'Must be a list of fee rows' });
      complete = false;
      continue;
    }

    complete = rowsMatchCountry(ctx, file, list) && complete;
    rows.push(...list);
  }

  sheet['fees'] = rows;

  return complete;
}

/** The rows of `fees/ci.json` are for the country `CI`. */
function rowsMatchCountry(ctx: LoadContext, file: string, rows: unknown[]): boolean {
  const country = (file.split('/').slice(-1)[0] as string).slice(0, 2).toUpperCase();
  let ok = true;

  rows.forEach((row, i) => {
    const written = (row as { country?: unknown } | null)?.country;

    if (typeof written === 'string' && written !== country) {
      ctx.issues.push({ file, path: `${i}.country`, message: `The file is for ${country}, the row says ${written}` });
      ok = false;
    }
  });

  return ok;
}

/** A data file as the keys of the sheet it holds, its texts resolved to English. Undefined when something is reported. */
function readPart(ctx: LoadContext, part: TextPart): Record<string, unknown> | undefined {
  const content = readJson(ctx, part.file);

  if (content === undefined) {
    return undefined;
  }

  const entries = part.layout.kind === 'value' ? wrapPart(part.layout, content.value) : keysOf(ctx, part.file, content.value, part.layout.keys);

  return entries !== undefined && resolveTexts(ctx, part, entries) ? entries : undefined;
}

/** Whether `sheet.json` says the sheet is verified, which decides how its texts are written. */
function isVerified(ctx: LoadContext, dir: string): boolean {
  try {
    const sheet: unknown = JSON.parse(readFileSync(join(ctx.root, dir, SHEET_PART), 'utf8'));

    return typeof sheet === 'object' && sheet !== null && (sheet as { status?: unknown }).status === 'verified';
  } catch {
    return false;
  }
}

/** The parsed JSON wrapped in an object, so a file holding `null` is not mistaken for a failure. */
function readJson(ctx: LoadContext, file: string): { value: unknown } | undefined {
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
