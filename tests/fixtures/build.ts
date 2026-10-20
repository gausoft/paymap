import { providerSchema } from '../../src/schema/provider';
import type { Dataset, RegisterFile } from '../../src/lib/dataset-types';
import { REFERENCE_DATA } from './records';

/** A minimal valid draft, overridden field by field. */
export function provider(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    slug: 'acme-pay',
    name: 'Acme Pay',
    status: 'draft',
    families: ['aggregator'],
    website: 'https://acme.example',
    sources: {},
    ...overrides,
  };
}

/** The test reference data with one parsed provider and the given register snapshots. */
export function dataset(record: Record<string, unknown>, registers: RegisterFile[] = []): Dataset {
  return {
    ...structuredClone(REFERENCE_DATA),
    providers: [{ file: 'data/providers/acme-pay.json', provider: providerSchema.parse(record) }],
    registers,
  };
}

/** A copy of `value` with every `source` key removed, at any depth. */
export function withoutSources(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(withoutSources);
  }

  if (value === null || typeof value !== 'object') {
    return value;
  }

  const entries = Object.entries(value).filter(([key]) => key !== 'source');

  return Object.fromEntries(entries.map(([key, child]) => [key, withoutSources(child)]));
}

export function messages(issues: Array<{ message: string }>): string[] {
  return issues.map((issue) => issue.message);
}

export function paths(issues: Array<{ path: string }>): string[] {
  return issues.map((issue) => issue.path);
}
