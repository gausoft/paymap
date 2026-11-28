import { describe, expect, it } from 'vitest';

import { noteParts } from '../src/lib/note-parts';

describe('noteParts', () => {
  it('writes ISO dates in the language of the page', () => {
    expect(noteParts('Read on 2026-11-28.', 'fr')).toEqual([{ kind: 'text', text: 'Read on 28 novembre 2026.' }]);
    expect(noteParts('Read on 2026-11-28.', 'en')).toEqual([{ kind: 'text', text: 'Read on 28 Nov 2026.' }]);
  });

  it('turns an address into a short link and keeps the punctuation after it', () => {
    expect(noteParts('See https://www.pay.example/fr/status/ (live).', 'en')).toEqual([
      { kind: 'text', text: 'See ' },
      { kind: 'link', url: 'https://www.pay.example/fr/status/', label: 'pay.example/fr/status' },
      { kind: 'text', text: ' (live).' },
    ]);
    expect(noteParts('(https://pay.example/a).', 'en')).toEqual([
      { kind: 'text', text: '(' },
      { kind: 'link', url: 'https://pay.example/a', label: 'pay.example/a' },
      { kind: 'text', text: ').' },
    ]);
  });

  it('leaves a note without date or address untouched', () => {
    expect(noteParts('No fee.', 'en')).toEqual([{ kind: 'text', text: 'No fee.' }]);
  });

  it('keeps an impossible date as written', () => {
    expect(noteParts('On 2026-13-45 and 2026-02-30.', 'en')).toEqual([{ kind: 'text', text: 'On 2026-13-45 and 2026-02-30.' }]);
  });

  it('keeps an address that does not parse as text', () => {
    expect(noteParts('See https://).', 'en')).toEqual([{ kind: 'text', text: 'See https://).' }]);
  });

  it('keeps a closing parenthesis that belongs to the address', () => {
    expect(noteParts('https://en.wikipedia.org/wiki/X_(Y).', 'en')[0]).toEqual({ kind: 'link', url: 'https://en.wikipedia.org/wiki/X_(Y)', label: 'en.wikipedia.org/wiki/X_(Y)' });
  });

  it('leaves dates inside an address alone and handles several links', () => {
    expect(noteParts('a https://web.archive.org/web/2026-11-28/https://p.example/x?q=1, b https://p.example/y on 2026-11-28', 'fr')).toEqual([
      { kind: 'text', text: 'a ' },
      { kind: 'link', url: 'https://web.archive.org/web/2026-11-28/https://p.example/x?q=1', label: 'web.archive.org/…/x' },
      { kind: 'text', text: ', b ' },
      { kind: 'link', url: 'https://p.example/y', label: 'p.example/y' },
      { kind: 'text', text: ' on 28 novembre 2026' },
    ]);
  });
});
