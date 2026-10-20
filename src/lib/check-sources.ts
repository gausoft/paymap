import type { Provider } from '../schema/provider';
import type { Report, SourceReference } from './dataset-types';

/** Every source a claim points to is declared, and every declared source is used. */
export function checkSources(provider: Provider, report: Report): void {
  const declared = new Set(Object.keys(provider.sources));
  const references = collectSourceReferences(provider);

  for (const { path, key } of references) {
    if (!declared.has(key)) {
      report(path, `Unknown source "${key}"`);
    }
  }

  const used = new Set(references.map(({ key }) => key));

  for (const key of declared) {
    if (!used.has(key)) {
      report(`sources.${key}`, `Source "${key}" is declared but never used`);
    }
  }
}

/** Every `source` key in the record outside the `sources` map, however deeply nested. */
export function collectSourceReferences(provider: Provider): SourceReference[] {
  const { sources: _declared, ...claims } = provider;
  const found: SourceReference[] = [];

  for (const [key, value] of Object.entries(claims)) {
    walkClaims(value, key, found);
  }

  return found;
}

function walkClaims(value: unknown, path: string, found: SourceReference[]): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => walkClaims(item, `${path}.${index}`, found));
    return;
  }

  if (value === null || typeof value !== 'object') {
    return;
  }

  for (const [key, child] of Object.entries(value)) {
    if (key === 'source' && typeof child === 'string') {
      found.push({ path: `${path}.source`, key: child });
    } else {
      walkClaims(child, `${path}.${key}`, found);
    }
  }
}
