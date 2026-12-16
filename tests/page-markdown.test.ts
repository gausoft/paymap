import { describe, expect, it } from 'vitest';

import { markdownPath } from '../src/lib/markdown-path';
import { pageMarkdown } from '../src/lib/page-markdown';

const PAGE = 'https://paymap.africa/en/providers/sample';
const render = (main: string): string => pageMarkdown(`<html><body><header>Menu</header><main>${main}</main></body></html>`, PAGE);

describe('markdownPath', () => {
  it('adds .md to the page address', () => {
    expect(markdownPath('/en/providers/sample')).toBe('/en/providers/sample.md');
    expect(markdownPath('/en/')).toBe('/en.md');
  });
});

describe('pageMarkdown', () => {
  it('keeps the main content only, without decorations, and names its source', () => {
    const text = render('<h1>Sample</h1><span aria-hidden="true">→</span><div hidden>Popup</div>');

    expect(text).toBe(`# Sample\n\nSource: ${PAGE}\n`);
  });

  it('separates items that only the layout separates', () => {
    const text = render('<div class="coverage-family"><i>Mobile money</i><span class="method-chip">Orange Money</span><span class="method-chip">Wave</span></div>');

    expect(text).toContain('_Mobile money:_ Orange Money, Wave');
  });

  it('keeps logos that carry a name and makes links absolute', () => {
    const text = render('<p><img alt="Visa"><a href="/en/glossary">Glossary</a></p>');

    expect(text).toContain('Visa [Glossary](https://paymap.africa/en/glossary)');
  });

  it('turns the choice of a panel into its heading', () => {
    const text = render('<div role="radiogroup"><label>Wave</label></div><div data-heading="Wave"><p>Two providers</p></div>');

    expect(text).toContain('### Wave\n\nTwo providers');
  });

  it('puts stacked entries on their own lines', () => {
    const text = render('<a class="row" href="/en/a">A</a><a class="row" href="/en/b" title="B page">B</a>');

    expect(text).toContain('[A](https://paymap.africa/en/a)\n\n[B](https://paymap.africa/en/b)');
  });

  it('writes the country a flag stands for', () => {
    const flag = (name: string): string => `<span class="tip-host" role="img" aria-label="${name}"><img alt=""><span class="tip" aria-hidden="true">${name}</span></span>`;

    expect(render(`<p>${flag('Togo')}${flag('Benin')}</p>`)).toContain('Togo, Benin');
  });

  it('keeps a rate on the line of its method', () => {
    const line = '<ul><li class="fee-line"><div class="fee-what"><span class="method-chip">Wave</span><p>VAT not stated.</p></div><div class="fee-price">1 %<small>Up to 500 XOF</small></div></li></ul>';

    expect(render(line)).toContain('* Wave: 1 % (Up to 500 XOF). VAT not stated.');
  });

  it('keeps French spacing and underscores in addresses', () => {
    const text = render('<p>Formule : Appli <a href="https://example.com/terms_ci">conditions</a></p>');

    expect(text).toContain('Formule : Appli [conditions](https://example.com/terms_ci)');
  });

  it('keeps what a closed bubble says about the provider', () => {
    const hint = '<div class="family-hint"><button>Aggregator</button><div hidden><p class="hint-why"><strong>At Sample</strong>Money lands on a balance.</p></div></div>';

    expect(render(hint)).toContain('**At Sample:** Money lands on a balance.');
  });

  it('fails on a page without main content', () => {
    expect(() => pageMarkdown('<html></html>', PAGE)).toThrow('no <main>');
  });
});
