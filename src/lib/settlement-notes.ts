import type { ProviderStrings } from '../i18n/provider-types';
import type { Fact } from './site-types';

/** The delays with the notes that every row repeats taken out, and those notes said once. */
export interface SettlementRows {
  facts: Fact[];
  /** Sentences said above the rows, each closed by who it concerns. */
  common: string[];
}

/**
 * A note word for word the same on several rows is said once above them: it names the rows it
 * concerns, or says it concerns every delay listed. A row with its own note keeps it.
 */
export function sayNotesOnce(facts: Fact[], strings: ProviderStrings): SettlementRows {
  const rows = new Map<string, Fact[]>();

  for (const fact of facts) {
    if (fact.note !== undefined) rows.set(fact.note, [...(rows.get(fact.note) ?? []), fact]);
  }

  const repeated = [...rows].filter(([, carriers]) => carriers.length > 1);
  const hoisted = new Set(repeated.map(([note]) => note));

  return {
    facts: facts.map((fact) => (fact.note !== undefined && hoisted.has(fact.note) ? withoutNote(fact) : fact)),
    common: repeated.map(([note, carriers]) => `${sentence(note)} ${scope(carriers, facts.length, strings)}`),
  };
}

function withoutNote({ note: _note, ...fact }: Fact): Fact {
  return fact;
}

function sentence(text: string): string {
  return /[.!?…]$/.test(text) ? text : `${text}.`;
}

function scope(carriers: Fact[], listed: number, strings: ProviderStrings): string {
  return carriers.length === listed ? strings.settlements.noteAllRows : strings.settlements.noteRows(carriers.map((fact) => fact.label).join(', '));
}
