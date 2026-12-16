import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { formatJson } from '../src/lib/format-json';
import type { JsonValue } from '../src/lib/json-types';

/** Directories whose files are written in the canonical layout, relative to the repository root. */
const FORMATTED_DIRS = ['data/providers'];

const root = fileURLToPath(new URL('..', import.meta.url));
const check = process.argv.includes('--check');

const unformatted = FORMATTED_DIRS.flatMap(formatDirectory);

if (check && unformatted.length > 0) {
  console.error(`Not in the canonical layout (run "npm run format:data"):\n${unformatted.map((file) => `  ${file}`).join('\n')}`);
  process.exit(1);
}

console.log(unformatted.length === 0 ? 'All data files are in the canonical layout.' : `Reformatted ${unformatted.length} file(s).`);

/** The files of a directory, and of the folders in it, that were not in the canonical layout; they are rewritten unless checking. */
function formatDirectory(dir: string): string[] {
  const entries = readdirSync(join(root, dir), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));

  return entries.flatMap((entry) => {
    if (entry.isDirectory()) {
      return formatDirectory(`${dir}/${entry.name}`);
    }

    return entry.name.endsWith('.json') ? formatFile(`${dir}/${entry.name}`) : [];
  });
}

function formatFile(path: string): string[] {
  const text = readFileSync(join(root, path), 'utf8');
  const value = JSON.parse(text) as JsonValue;
  const formatted = formatJson(value);

  if (!isDeepStrictEqual(JSON.parse(formatted), value)) {
    throw new Error(`${path}: formatting would change the content`);
  }

  if (formatted === text) {
    return [];
  }

  if (!check) {
    writeFileSync(join(root, path), formatted);
  }

  return [path];
}
