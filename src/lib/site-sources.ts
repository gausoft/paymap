import type { Locale } from '../i18n/locales';
import type { Provider } from '../schema/provider';
import { formatDate } from './site-format';
import type { Fact, RecapLink, SectionSources, SourceGroup } from './site-types';

/** Above this many path segments, a label keeps the host and the last segment. */
const MAX_SEGMENTS = 2;

/** Source keys of each section of a sheet, in the order the section uses them. */
export function sectionSourceKeys(provider: Provider, onboarding: Fact[], operations: Fact[], integration: Fact[]): SectionSources {
  return {
    coverage: [...provider.coverage.map((entry) => entry.source), ...provider.capabilities.map((capability) => capability.source)],
    fees: provider.fees.map((fee) => fee.source),
    settlements: provider.settlements.map((delay) => delay.source),
    onboarding: factSources(onboarding),
    operations: factSources(operations),
    integration: factSources(integration),
    licences: [...provider.licences.map((licence) => licence.source), ...provider.not_found_in.map((absence) => absence.source)],
  };
}

function factSources(facts: Fact[]): string[] {
  return facts.flatMap((fact) => (fact.value === null || fact.source === undefined ? [] : [fact.source]));
}

/** Each address once, grouped by the day it was observed so a shared date is written once. */
export function sourceGroups(provider: Provider, keys: readonly string[], locale: Locale): SourceGroup[] {
  const byDate = new Map<string, Map<string, RecapLink>>();

  for (const key of new Set(keys)) {
    const source = provider.sources[key];

    if (source === undefined) {
      throw new Error(`${provider.slug}: unknown source "${key}"`);
    }

    const links = byDate.get(source.observed_at) ?? new Map<string, RecapLink>();
    links.set(source.url, { url: source.url, label: sourceLabel(source.url), kind: source.kind });
    byDate.set(source.observed_at, links);
  }

  return [...byDate].map(([date, links]) => ({ observedAt: formatDate(date, locale), links: [...links.values()] }));
}

/** `https://www.wave.com/fr/business/` as `wave.com/fr/business`, a long path shortened to its last segment. */
export function sourceLabel(url: string): string {
  const parsed = new URL(url);
  const host = parsed.hostname.replace(/^www\./, '');
  const segments = parsed.pathname.split('/').filter((segment) => segment !== '').map(readable);

  if (segments.length === 0) return host;

  const path = segments.length > MAX_SEGMENTS ? `…/${segments.at(-1) ?? ''}` : segments.join('/');

  return `${host}/${path}`;
}

function readable(segment: string): string {
  try {
    return decodeURIComponent(segment).replace(/\s+/g, ' ').trim();
  } catch {
    return segment;
  }
}
