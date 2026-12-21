import type { FoldedNote } from './folded-note-types';
import type { SettlementFact } from './settlement-types';

/**
 * The notes of the delays, each said once with the delays it explains: by their flags when the
 * countries alone tell them apart, by name otherwise. A note every delay carries names none.
 */
export function settlementNotes(facts: readonly SettlementFact[]): FoldedNote[] {
  const inView = unclearDelays(facts);

  return foldedNotes(facts.filter((fact) => !inView.has(fact)), facts);
}

/** Two delays to the same account on the same terms: only their notes tell them apart, so those stay beside the figures. */
export function unclearDelays(facts: readonly SettlementFact[]): ReadonlySet<SettlementFact> {
  const key = (fact: SettlementFact): string => JSON.stringify([fact.country, fact.destination, fact.tags]);

  return new Set(facts.filter((fact) => fact.note !== undefined && facts.some((other) => other !== fact && key(other) === key(fact))));
}

function foldedNotes(facts: readonly SettlementFact[], all: readonly SettlementFact[]): FoldedNote[] {
  const carriers = new Map<string, SettlementFact[]>();

  for (const fact of facts) {
    if (fact.note !== undefined) carriers.set(fact.note, [...(carriers.get(fact.note) ?? []), fact]);
  }

  return [...carriers].map(([text, rows]) => ({ text, ...scope(rows, all) }));
}

function scope(rows: SettlementFact[], all: readonly SettlementFact[]): Omit<FoldedNote, 'text'> {
  if (rows.length === all.length) {
    return {};
  }

  const countries = rows.flatMap((row) => (row.country === undefined ? [] : [row.country]));
  const apart = countries.length === rows.length && !all.some((fact) => !rows.includes(fact) && fact.country !== undefined && countries.includes(fact.country));

  return apart ? { countries: [...new Set(countries)] } : { about: rows.map((row) => `${row.label} (${row.value})`).join(', ') };
}
