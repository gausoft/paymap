import { describe, expect, it } from 'vitest';

import { normalise } from '../src/lib/search-match';

describe('normalise', () => {
  it('drops case, accents and apostrophes', () => {
    expect(normalise('Côte d’Ivoire')).toBe('cote d ivoire');
  });
});
