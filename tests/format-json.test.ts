import { describe, expect, it } from 'vitest';

import { formatJson } from '../src/lib/format-json';
import type { JsonValue } from '../src/lib/json-types';

describe('canonical JSON layout', () => {
  it('keeps a list or object of plain values on one line', () => {
    expect(formatJson({ a: 1, b: ['x', 'y'], c: { kind: 'card' } })).toBe('{\n  "a": 1,\n  "b": ["x", "y"],\n  "c": {"kind": "card"}\n}\n');
  });

  it('keeps the order of keys of a text written in two languages, one language per line when it is long', () => {
    const long = 'x'.repeat(120);

    expect(formatJson({ note: { en: 'Paid', fr: 'Payé' } })).toBe('{\n  "note": {"en": "Paid", "fr": "Payé"}\n}\n');
    expect(formatJson({ note: { en: long, fr: 'Payé' } })).toBe(`{\n  "note": {\n    "en": "${long}",\n    "fr": "Payé"\n  }\n}\n`);
  });

  it('spreads a long entry over several lines', () => {
    const long = 'x'.repeat(150);

    expect(formatJson({ list: [{ note: long }] })).toBe(`{\n  "list": [\n    {\n      "note": "${long}"\n    }\n  ]\n}\n`);
  });

  it('never changes the content', () => {
    const value: JsonValue = { s: 'a "quoted" é text', n: null, e: [], o: {}, deep: [[1, 2], { k: [true, false] }], long: 'y'.repeat(200) };

    expect(JSON.parse(formatJson(value))).toEqual(value);
  });

  it('is stable when applied twice', () => {
    const value: JsonValue = { a: [{ b: 'z'.repeat(90), c: 'w'.repeat(90) }, 1, 2] };
    const once = formatJson(value);

    expect(formatJson(JSON.parse(once) as JsonValue)).toBe(once);
  });
});
