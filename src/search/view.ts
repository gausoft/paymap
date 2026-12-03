import { searchGlossary } from '../lib/glossary-search';
import type { GlossaryResult, SearchPayload } from './payload-types';
import { compact } from './parse-query';
import { search } from './search';
import type { ProviderHit, QueryPart, SearchResult, SheetSection } from './types';
import type { EmptyView, ProviderRow, SearchNote, SearchView, SectionRow, ViewStrings } from './view-types';

/** Providers shown before the list is unfolded. */
export const FIRST_ROWS = 6;

/** Definitions shown, and how many matches make a word too vague to define. */
const MAX_TERMS = 2;
const VAGUE_TERMS = 6;

/** Reasons that fit under a provider name. */
const MAX_REASONS = 4;

/** Shortest unknown word worth pointing out: below, it is still being typed. */
const MIN_UNKNOWN = 3;

/** What the window shows for a query. `unfolded` lists every provider. */
export function searchView(payload: SearchPayload, strings: ViewStrings, text: string, unfolded: boolean): SearchView {
  const result = search(payload.index, text);
  const shown = unfolded ? result.hits : result.hits.slice(0, FIRST_ROWS);
  const terms = result.query.negated.length > 0 ? [] : definitionsOf(payload, text);
  const found = result.hits.length > 0 || terms.length > 0;

  return {
    notes: result.hits.length > 0 ? notesOf(result, strings) : [],
    providers: shown.map((hit) => providerRow(payload, hit)),
    total: result.hits.length,
    sections: sectionsOf(payload, result),
    terms,
    empty: found ? null : emptyView(result, strings, text.trim()),
  };
}

function definitionsOf(payload: SearchPayload, text: string): GlossaryResult[] {
  const ids = searchGlossary(payload.terms, text);

  if (ids.length >= VAGUE_TERMS) return [];

  return ids.slice(0, MAX_TERMS).flatMap((id) => payload.definitions[id] ?? []);
}

function notesOf({ query }: SearchResult, strings: ViewStrings): SearchNote[] {
  const corrected = query.parts.filter((part) => part.guessed || isAlias(part));
  const unknown = query.ignored.filter((word) => word.length >= MIN_UNKNOWN);
  const notes: SearchNote[] = [];

  if (corrected.length > 0) {
    const name = corrected.map((part) => partLabel(part, strings.or)).join(', ');
    const typed = corrected.map((part) => part.text).join(', ');

    notes.push({ text: fill(strings.corrected, { name, query: typed }), strong: name });
  }

  if (unknown.length > 0) {
    const words = unknown.join(', ');

    notes.push({ text: fill(strings.ignored, { words }), strong: words });
  }

  return notes;
}

/** "abidjan" and "flooz" are understood as something the results name otherwise. */
function isAlias({ entities, text }: QueryPart): boolean {
  return entities.length === 1 && (entities[0]?.aliases ?? []).some((alias) => compact(alias) === compact(text));
}

function partLabel({ entities }: QueryPart, or: string): string {
  return [...new Set(entities.map((entity) => entity.label))].slice(0, 2).join(or);
}

function providerRow(payload: SearchPayload, { slug, reasons, section }: ProviderHit): ProviderRow {
  const card = cardOf(payload, slug);

  return {
    ...card,
    href: section === null ? card.href : sectionHref(card.href, section),
    name: payload.index.providers.find((provider) => provider.slug === slug)?.name ?? slug,
    reasons: reasons.slice(0, MAX_REASONS),
    section: payload.sections.find(({ id }) => id === section)?.label ?? null,
  };
}

/** The ways into a sheet, when the query names one provider. */
function sectionsOf(payload: SearchPayload, { query, hits }: SearchResult): SectionRow[] {
  const [hit] = hits;
  const named = query.parts.some((part) => part.entities.some(({ id }) => id === `provider:${hit?.slug}`));

  if (hit === undefined || hits.length > 1 || !named) return [];

  const { href } = cardOf(payload, hit.slug);

  return payload.sections.map((section) => ({ ...section, href: sectionHref(href, section.id) }));
}

function cardOf(payload: SearchPayload, slug: string): SearchPayload['cards'][string] {
  const card = payload.cards[slug];

  if (card === undefined) throw new Error(`No search card for "${slug}"`);

  return card;
}

function sectionHref(href: string, section: SheetSection): string {
  return `${href}#${section}`;
}

function emptyView({ query }: SearchResult, strings: ViewStrings, text: string): EmptyView {
  const [excluded] = query.negated;
  if (excluded !== undefined) return { title: strings.negation, hint: fill(strings.negationHint, { criterion: partLabel(excluded, strings.or) }), suggest: false };

  const criteria = query.parts.map((part) => partLabel(part, strings.or)).join(', ');

  if (query.parts.length === 0) return { title: fill(strings.noResult, { query: text }), hint: strings.noResultHint, suggest: true };

  if (query.parts.every((part) => part.entities.every(({ kind }) => kind === 'section'))) {
    return { title: fill(strings.sectionAlone, { section: criteria }), hint: fill(strings.sectionAloneHint, { query: text }), suggest: false };
  }

  return { title: strings.notStated, hint: fill(strings.notStatedHint, { criteria }), suggest: false };
}

/** Puts values in the `{name}` places of a sentence. */
export function fill(template: string, values: Readonly<Record<string, string>>): string {
  return template.replace(/\{(\w+)\}/g, (place, name: string) => values[name] ?? place);
}
