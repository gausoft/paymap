import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { z } from 'zod';

import { glossaryGroupSchema } from '../schema/glossary';
import { brandLogosFileSchema, logosFileSchema, methodLogosFileSchema } from '../schema/logo';
import { providerSchema, type Provider } from '../schema/provider';
import { brandsFileSchema, countriesFileSchema, currenciesFileSchema, placesFileSchema, regulatorsFileSchema } from '../schema/reference';
import { registerSchema } from '../schema/register';
import {
  BRAND_LOGOS_DIR,
  BRAND_LOGOS_FILE,
  BRANDS_FILE,
  COUNTRIES_FILE,
  CURRENCIES_FILE,
  GLOSSARY_DIR,
  LOGOS_DIR,
  LOGOS_FILE,
  METHOD_LOGOS_DIR,
  METHOD_LOGOS_FILE,
  PLACES_FILE,
  PROVIDERS_DIR,
  PUBLIC_DIR,
  REGISTERS_DIR,
  REGULATORS_FILE,
} from './data-paths';
import type { GlossaryFile, LoadResult, ProviderFile, RegisterFile } from './dataset-types';
import { expandFees } from './expand-fees';
import { readProviderFolder } from './load-provider-folder';
import type { LoadContext, LogoList } from './load-types';

/** Reads and parses every data file. Unreadable files and schema errors are returned, never thrown. */
export function loadDataset(root: string): LoadResult {
  const ctx: LoadContext = { root, issues: [] };

  const countries = parseFile(ctx, COUNTRIES_FILE, countriesFileSchema) ?? [];
  const currencies = parseFile(ctx, CURRENCIES_FILE, currenciesFileSchema) ?? [];
  const places = parseFile(ctx, PLACES_FILE, placesFileSchema) ?? [];
  const brands = parseFile(ctx, BRANDS_FILE, brandsFileSchema) ?? [];
  const regulators = parseFile(ctx, REGULATORS_FILE, regulatorsFileSchema) ?? [];
  const providers = loadProviders(ctx);
  const registers = loadRegisters(ctx);
  const logos = loadLogos(ctx, { file: LOGOS_FILE, dir: LOGOS_DIR, schema: logosFileSchema });
  const brandLogos = loadLogos(ctx, { file: BRAND_LOGOS_FILE, dir: BRAND_LOGOS_DIR, schema: brandLogosFileSchema });
  const methodLogos = loadLogos(ctx, { file: METHOD_LOGOS_FILE, dir: METHOD_LOGOS_DIR, schema: methodLogosFileSchema });
  const glossary = loadGlossary(ctx);

  return {
    dataset: { providers, countries, places, currencies, brands, regulators, registers, logos, brandLogos, methodLogos, glossary },
    issues: ctx.issues,
  };
}

function parseFile<T extends z.ZodType>(ctx: LoadContext, file: string, schema: T): z.infer<T> | undefined {
  const json = readJson(ctx, file);

  if (json === undefined) {
    return undefined;
  }

  return parseValue(ctx, file, json.value, schema);
}

function parseValue<T extends z.ZodType>(ctx: LoadContext, file: string, value: unknown, schema: T): z.infer<T> | undefined {
  const result = schema.safeParse(value);

  if (!result.success) {
    for (const error of result.error.issues) {
      ctx.issues.push({ file, path: error.path.join('.'), message: error.message });
    }
    return undefined;
  }

  return result.data;
}

/** The parsed JSON wrapped in an object, so a file holding `null` is not mistaken for a failure. */
function readJson(ctx: LoadContext, file: string): { value: unknown } | undefined {
  try {
    return { value: JSON.parse(readFileSync(join(ctx.root, file), 'utf8')) };
  } catch (error) {
    ctx.issues.push({ file, path: '', message: `Cannot read file: ${describe(error)}` });
    return undefined;
  }
}

function describe(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Sheets of the providers directory: a `<slug>.json` file, or a `<slug>` folder of parts for a large sheet. */
function loadProviders(ctx: LoadContext): ProviderFile[] {
  const providers: ProviderFile[] = [];

  for (const entry of listProviderEntries(ctx)) {
    const provider = entry.folder ? parseFolder(ctx, entry.path) : parseSingleFile(ctx, entry.path);

    if (provider !== undefined) {
      providers.push({ file: entry.path, provider });
    }
  }

  return providers;
}

function parseFolder(ctx: LoadContext, dir: string): Provider | undefined {
  const sheet = readProviderFolder(ctx, dir);

  return sheet === undefined ? undefined : parseSheet(ctx, dir, sheet);
}

function parseSingleFile(ctx: LoadContext, file: string): Provider | undefined {
  const json = readJson(ctx, file);

  if (json === undefined) {
    return undefined;
  }

  return isRecord(json.value) ? parseSheet(ctx, file, json.value) : parseValue(ctx, file, json.value, providerSchema);
}

/** A sheet as written on disk, its fee rules spelled out, checked against the schema. */
function parseSheet(ctx: LoadContext, file: string, sheet: Record<string, unknown>): Provider | undefined {
  expandFees(ctx, file, sheet);

  return parseValue(ctx, file, sheet, providerSchema);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** The sheets of the providers directory, relative to the root, sorted by name. */
function listProviderEntries(ctx: LoadContext): { path: string; folder: boolean }[] {
  const dir = join(ctx.root, PROVIDERS_DIR);

  if (!existsSync(dir)) {
    ctx.issues.push({ file: PROVIDERS_DIR, path: '', message: 'Directory is missing' });
    return [];
  }

  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() || entry.name.endsWith('.json'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((entry) => ({ path: relative(ctx.root, join(dir, entry.name)), folder: entry.isDirectory() }));
}

function loadRegisters(ctx: LoadContext): RegisterFile[] {
  const registers: RegisterFile[] = [];

  for (const file of listJson(ctx, REGISTERS_DIR, false)) {
    const register = parseFile(ctx, file, registerSchema);

    if (register !== undefined) {
      registers.push({ file, register });
    }
  }

  return registers;
}

/** Sections of the glossary, in the order they are shown. */
function loadGlossary(ctx: LoadContext): GlossaryFile[] {
  const files: GlossaryFile[] = [];

  for (const file of listJson(ctx, GLOSSARY_DIR, false)) {
    const group = parseFile(ctx, file, glossaryGroupSchema);

    if (group !== undefined) {
      files.push({ file, group });
    }
  }

  return files.sort((a, b) => a.group.order - b.group.order);
}

/** Logo entries of one list, each pointing to a file that exists under `public/`. */
function loadLogos<T extends { file: string }>(ctx: LoadContext, list: LogoList<T>): T[] {
  const logos: T[] = parseFile(ctx, list.file, list.schema) ?? [];

  logos.forEach((logo, i) => {
    if (!isFile(join(ctx.root, PUBLIC_DIR, logo.file))) {
      ctx.issues.push({ file: list.file, path: `${i}.file`, message: `File "${PUBLIC_DIR}/${logo.file}" is missing` });
    }
  });

  reportUnlistedLogos(ctx, list, new Set(logos.map((logo) => logo.file)));

  return logos;
}

function isFile(path: string): boolean {
  return existsSync(path) && statSync(path).isFile();
}

/** A logo file without an entry would be served with no source: each one must be listed. */
function reportUnlistedLogos<T>(ctx: LoadContext, list: LogoList<T>, listed: ReadonlySet<string>): void {
  const dir = join(ctx.root, PUBLIC_DIR, list.dir);

  if (!existsSync(dir)) {
    return;
  }

  for (const name of readdirSync(dir).sort()) {
    const file = `${list.dir}/${name}`;

    if (isFile(join(dir, name)) && !listed.has(file)) {
      ctx.issues.push({ file: list.file, path: '', message: `File "${PUBLIC_DIR}/${file}" has no entry` });
    }
  }
}

/** JSON files of a data directory, relative to the root, sorted. A missing required directory is an issue. */
function listJson(ctx: LoadContext, dir: string, required: boolean): string[] {
  const absolute = join(ctx.root, dir);

  if (!existsSync(absolute)) {
    if (required) {
      ctx.issues.push({ file: dir, path: '', message: 'Directory is missing' });
    }
    return [];
  }

  try {
    return readdirSync(absolute)
      .filter((name) => name.endsWith('.json'))
      .sort()
      .map((name) => relative(ctx.root, join(absolute, name)));
  } catch (error) {
    ctx.issues.push({ file: dir, path: '', message: `Cannot list directory: ${describe(error)}` });
    return [];
  }
}
