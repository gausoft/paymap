import { describe, expect, it } from 'vitest';

import { parseLayout } from '../src/lib/catalogue-layout';

describe('parseLayout', () => {
  it('opens the grid on a first visit', () => {
    expect(parseLayout(null)).toBe('grid');
  });

  it('keeps a layout the visitor chose', () => {
    expect(parseLayout('list')).toBe('list');
    expect(parseLayout('grid')).toBe('grid');
  });

  it('falls back to the grid on an unknown value', () => {
    expect(parseLayout('table')).toBe('grid');
  });
});
