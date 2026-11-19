import { describe, expect, it } from 'vitest';

import { inlineJson } from '../src/lib/inline-json';

describe('inlineJson', () => {
  it('cannot close the script element it is embedded in', () => {
    const hostile = { name: '</script><script>alert(1)</script><!--' };
    const json = inlineJson(hostile);

    expect(json).not.toContain('<');
    expect(JSON.parse(json)).toEqual(hostile);
  });

  it('escapes the line separators older parsers reject', () => {
    const json = inlineJson({ text: 'a\u2028b\u2029c' });

    expect(json).toBe('{"text":"a\\u2028b\\u2029c"}');
    expect(JSON.parse(json)).toEqual({ text: 'a\u2028b\u2029c' });
  });
});
