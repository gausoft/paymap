import type { ReferenceContext } from './dataset-types';

/** Each helper reports `path` when the identifier is not in the reference data. */
export function requireCountry(ctx: ReferenceContext, code: string | undefined, path: string): void {
  if (code !== undefined && !ctx.known.countries.has(code)) {
    ctx.report(path, `Unknown country "${code}"`);
  }
}

export function requireCurrency(ctx: ReferenceContext, code: string | undefined, path: string): void {
  if (code !== undefined && !ctx.known.currencies.has(code)) {
    ctx.report(path, `Unknown currency "${code}"`);
  }
}

export function requireRegulator(ctx: ReferenceContext, id: string, path: string): void {
  if (!ctx.known.regulators.has(id)) {
    ctx.report(path, `Unknown regulator "${id}"`);
  }
}

export function requireBrand(ctx: ReferenceContext, id: string | undefined, path: string): void {
  if (id !== undefined && !ctx.known.brands.has(id)) {
    ctx.report(path, `Unknown brand "${id}"`);
  }
}

export function requireProvider(ctx: ReferenceContext, slug: string | undefined, path: string): void {
  if (slug !== undefined && !ctx.known.providers.has(slug)) {
    ctx.report(path, `Unknown parent provider "${slug}"`);
  }
}
