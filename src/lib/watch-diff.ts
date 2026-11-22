import type { TextDiff } from './watch-types';

/** Lines present in only one of the two readings. Order inside a page is not compared. */
export function diffText(previous: string, current: string): TextDiff {
  const before = new Set(previous.split('\n'));
  const after = new Set(current.split('\n'));

  return {
    added: [...after].filter((line) => !before.has(line)),
    removed: [...before].filter((line) => !after.has(line)),
  };
}
