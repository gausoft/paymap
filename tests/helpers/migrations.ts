import { readdirSync, readFileSync } from 'node:fs';
import type { DatabaseSync } from 'node:sqlite';

const DIRECTORY = 'service/migrations';

/** Which migrations to apply: those after `after` (excluded) and up to `until` (included). All of them by default. */
export interface Range {
  readonly after?: string;
  readonly until?: string;
}

/** Applies the migrations of the service in their order, as the platform would. */
export function migrate(database: DatabaseSync, { after = '', until }: Range = {}): void {
  const files = readdirSync(DIRECTORY).filter((name) => name.endsWith('.sql')).sort();

  for (const name of files) {
    if (name <= after || (until !== undefined && name > until)) continue;

    database.exec(readFileSync(`${DIRECTORY}/${name}`, 'utf8'));
  }
}
