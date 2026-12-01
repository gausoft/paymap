import { describe, expect, it } from 'vitest';

import { shorten } from '../src/lib/shorten';

describe('shorten', () => {
  it('keeps a text that fits', () => {
    expect(shorten('abcde', 5)).toBe('abcde');
  });

  it('cuts at the last space before the limit and marks the cut', () => {
    expect(shorten('one two three four', 10)).toBe('one two…');
  });

  it('drops the punctuation left at the cut', () => {
    expect(shorten('one, two three', 6)).toBe('one…');
  });

  it('cuts at the limit when a space falls exactly on it', () => {
    expect(shorten('abcd efgh', 4)).toBe('abcd…');
  });

  it('cuts mid-word when the text has no space before the limit', () => {
    expect(shorten('abcdefghij', 4)).toBe('abcd…');
  });

  it('never goes past the limit plus the mark', () => {
    const text = 'word '.repeat(60);

    for (const max of [20, 77, 155]) {
      expect(shorten(text, max).length).toBeLessThanOrEqual(max + 1);
    }
  });
});
