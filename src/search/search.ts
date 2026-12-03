import { parseQuery } from './parse-query';
import type { ProviderHit, QueryPart, SearchEntity, SearchIndex, SearchProvider, SearchResult, SheetSection } from './types';

/** Kinds stated per country, which must all hold in the same country. */
const ROW_KINDS: ReadonlySet<SearchEntity['kind']> = new Set(['brand', 'method', 'currency', 'ability']);

/** Providers that answer every part of a query, those named in it first, then by name. */
export function search(index: SearchIndex, text: string): SearchResult {
  const query = parseQuery(text, index.entities);
  const named = query.parts.some(isProvider);
  const asked = criteria(query.parts, named);

  if (asked.length === 0 || query.negated.length > 0) return { query, hits: [] };

  const section = sectionAsked(query.parts, named);
  const hits = index.providers
    .flatMap((provider) => {
      const reasons = reasonsOf(provider, asked);

      return reasons === null ? [] : [{ provider, first: isNamed(provider, asked), hit: { slug: provider.slug, reasons, section: section ?? sectionOfFeatures(provider, asked) } satisfies ProviderHit }];
    })
    .sort((a, b) => Number(b.first) - Number(a.first) || a.provider.name.localeCompare(b.provider.name, 'en'));

  return { query, hits: hits.map(({ hit }) => hit) };
}

/**
 * What a provider must answer. Several provider names are alternatives. Next to a name, a section
 * or a feature asks where to look in its sheet and leaves nobody out.
 */
function criteria(parts: readonly QueryPart[], named: boolean): QueryPart[] {
  const names = parts.filter(isProvider);
  const rest = parts.filter((part) => !isProvider(part)).flatMap((part) => {
    const entities = part.entities.filter(({ kind }) => kind !== 'section' && !(named && kind === 'feature'));

    return entities.length === 0 ? [] : [{ ...part, entities }];
  });
  const [first] = names;

  return first === undefined ? rest : [{ ...first, entities: names.flatMap((part) => part.entities) }, ...rest];
}

/** The labels of what a provider answers, or `null` when it leaves a part of the query unanswered. */
function reasonsOf(provider: SearchProvider, parts: readonly QueryPart[]): string[] | null {
  const whole = parts.filter((part) => !isRowPart(part) && !isPlace(part));
  const answers = whole.map((part) => part.entities.filter((entity) => answersWhole(provider, entity)));

  if (answers.some((found) => found.length === 0)) return null;

  const rowLabels = rowReasons(provider, parts.filter(isRowPart), parts.filter((part) => isPlace(part) && !isRowPart(part)));

  if (rowLabels === null) return null;

  return [...new Set([...rowLabels, ...answers.flat().filter((entity) => entity.kind !== 'provider').map((entity) => provider.details[entity.id] ?? entity.label)])];
}

/**
 * Each place asked for needs one coverage row that also states everything asked per country.
 * With no place, one row of any country is enough.
 */
function rowReasons(provider: SearchProvider, perRow: readonly QueryPart[], places: readonly QueryPart[]): string[] | null {
  const labels: string[] = [];

  for (const place of places.length === 0 ? [null] : places) {
    const found = rowFor(provider, perRow, place);

    if (found === null) return null;

    labels.push(...found);
  }

  return labels;
}

function rowFor(provider: SearchProvider, perRow: readonly QueryPart[], place: QueryPart | null): string[] | null {
  if (place === null && perRow.length === 0) return [];

  for (const row of provider.rows) {
    const where = place === null ? [] : place.entities.filter((entity) => inPlace(row.country, entity) || answersWhole(provider, entity));
    if (place !== null && where.length === 0) continue;

    const found = perRow.map((part) => part.entities.filter((entity) => (ROW_KINDS.has(entity.kind) ? row.facts.includes(entity.id) : answersWhole(provider, entity))));
    if (found.every((entities) => entities.length > 0)) return [...where, ...found.flat()].filter((entity) => entity.kind !== 'provider').map((entity) => entity.label);
  }

  return null;
}

function answersWhole(provider: SearchProvider, entity: SearchEntity): boolean {
  return entity.kind === 'provider' ? entity.id === `provider:${provider.slug}` : provider.facts.includes(entity.id);
}

function inPlace(country: string, entity: SearchEntity): boolean {
  return entity.id === `country:${country}` || (entity.kind === 'zone' && (entity.countries ?? []).includes(country));
}

function isRowPart(part: QueryPart): boolean {
  return part.entities.some((entity) => ROW_KINDS.has(entity.kind));
}

function isPlace(part: QueryPart): boolean {
  return part.entities.some((entity) => entity.kind === 'country' || entity.kind === 'zone');
}

function isProvider(part: QueryPart): boolean {
  return part.entities.every(({ kind }) => kind === 'provider');
}

function isNamed(provider: SearchProvider, parts: readonly QueryPart[]): boolean {
  return parts.some((part) => part.entities.some((entity) => entity.id === `provider:${provider.slug}`));
}

/** The section named, or next to a provider the one that states the feature asked for. */
function sectionAsked(parts: readonly QueryPart[], named: boolean): SheetSection | null {
  const entities = parts.flatMap((part) => part.entities);
  const section = entities.find(({ kind }) => kind === 'section') ?? (named ? entities.find(({ kind }) => kind === 'feature') : undefined);

  return section?.section ?? null;
}

/** Where the sheet states the first feature asked for. */
function sectionOfFeatures(provider: SearchProvider, parts: readonly QueryPart[]): SheetSection | null {
  const feature = parts.flatMap((part) => part.entities).find((entity) => entity.kind === 'feature' && provider.facts.includes(entity.id));

  return feature?.section ?? null;
}
