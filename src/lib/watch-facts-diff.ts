import type { FactsDiff } from './watch-facts-types';

/** Facts present in only one of the two lists. */
export function diffFacts(previous: string[], current: string[]): FactsDiff {
  const before = new Set(previous);
  const after = new Set(current);

  return {
    added: current.filter((fact) => !before.has(fact)),
    removed: previous.filter((fact) => !after.has(fact)),
  };
}
