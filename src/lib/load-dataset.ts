import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

import type { z } from 'zod';

import { providerSchema } from '../schema/provider';
import { brandsFileSchema, countriesFileSchema, currenciesFileSchema, regulatorsFileSchema } from '../schema/reference';
import { registerSchema } from '../schema/register';
import { BRANDS_FILE, COUNTRIES_FILE, CURRENCIES_FILE, PROVIDERS_DIR, REGISTERS_DIR, REGULATORS_FILE } from './data-paths';
import type { LoadResult, ProviderFile, RegisterFile } from './dataset-types';
import type { LoadContext } from './load-types';

/** Reads and parses every data file. Unreadable files and schema errors are returned, never thrown. */
export function loadDataset(root: string): LoadResult {
  const ctx: LoadContext = { root, issues: [] };

  const countries = parseFile(ctx, COUNTRIES_FILE, countriesFileSchema) ?? [];
  const currencies = parseFile(ctx, CURRENCIES_FILE, currenciesFileSchema) ?? [];
  const brands = parseFile(ctx, BRANDS_FILE, brandsFileSchema) ?? [];
  const regulators = parseFile(ctx, REGULATORS_FILE, regulatorsFileSchema) ?? [];
  const providers = loadProviders(ctx);
  const registers = loadRegisters(ctx);

  return { dataset: { providers, countries, currencies, brands, regulators, registers }, issues: ctx.issues };
}

function parseFile<T extends z.ZodType>(ctx: LoadContext, file: string, schema: T): z.infer<T> | undefined {
  const json = readJson(ctx, file);

  if (json === undefined) {
    return undefined;
  }

  const result = schema.safeParse(json.value);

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

function loadProviders(ctx: LoadContext): ProviderFile[] {
  const providers: ProviderFile[] = [];

  for (const file of listJson(ctx, PROVIDERS_DIR, true)) {
    const provider = parseFile(ctx, file, providerSchema);

    if (provider !== undefined) {
      providers.push({ file, provider });
    }
  }

  return providers;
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
