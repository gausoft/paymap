import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const created: string[] = [];

/** A fresh empty directory, removed by `removeTempRoots` (call it from `afterEach`). */
export function tempRoot(): string {
  const root = mkdtempSync(join(tmpdir(), 'watch-'));

  created.push(root);

  return root;
}

export function removeTempRoots(): void {
  for (const root of created.splice(0)) rmSync(root, { recursive: true, force: true });
}
