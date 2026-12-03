import { LOCALES, type Locale } from '../i18n/locales';
import type { GlossaryGroup, GlossaryTerm } from '../schema/glossary';
import { searchable } from './glossary-search';
import type { GlossaryEntry } from './glossary-types';

/** What the page searches in. Names of every language count, so "refund" finds "Remboursement". */
export function glossaryEntries(groups: readonly GlossaryGroup[], locale: Locale): GlossaryEntry[] {
  return groups.flatMap((group) => group.terms.map((term) => entry(term, locale)));
}

function entry(term: GlossaryTerm, locale: Locale): GlossaryEntry {
  const names = LOCALES.flatMap((code) => [term[code].name, term[code].alias ?? '']);
  const { definition, example = '' } = term[locale];

  return {
    id: term.id,
    names: searchable([...names, ...(term.keywords ?? [])].join(' ')),
    body: searchable(`${definition} ${example}`),
  };
}
