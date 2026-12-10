import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => readFileSync(path, 'utf8');

const CARD_GRIDS = ['src/components/provider/OperationsGrid.astro', 'src/components/FeeTable.astro'];

describe('fluid card grids', () => {
  it('defines one shared rule that lets cards share the row', () => {
    const css = read('src/styles/site.css');

    expect(css).toMatch(/\.fluid-cards\s*\{[^}]*repeat\(auto-fit, minmax\(min\(100%, var\(--card-min, 18rem\)\), 1fr\)\)/);
    expect(css).toMatch(/\.fluid-cards\s*\{[^}]*align-items: stretch/);
  });

  it.each(CARD_GRIDS)('%s uses the shared rule and sets no column count of its own', (path) => {
    const source = read(path);

    expect(source).toContain('fluid-cards');
    expect(source).not.toMatch(/grid-template-columns:\s*repeat\(\d/);
    expect(source).not.toMatch(/grid-template-columns:\s*1fr 1fr/);
  });
});
