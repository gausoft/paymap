import type { SearchIcon } from './payload-types';
import type { SearchNote } from './view-types';

/** A new element with a class and an optional text, never parsed as HTML. */
export function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);

  node.className = className;
  if (text !== undefined) node.textContent = text;

  return node;
}

/** A drawing on its coloured disc, as in the glossary. */
export function disc({ icon, background, foreground }: SearchIcon): HTMLElement {
  const node = element('span', 'disc');

  node.style.background = background;
  node.style.color = foreground;
  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = `<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false">${icon}</svg>`;

  return node;
}

/** The long arrow shown where a row leads somewhere. */
export function arrow(): HTMLElement {
  const node = element('span', 'arrow');

  node.setAttribute('aria-hidden', 'true');
  node.innerHTML = '<svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M1 5h16M13 1l4 4-4 4"/></svg>';

  return node;
}

/** A provider's logo, or its letter in the colour of its catalogue card. */
export function badge({ mark, initial, tone }: { mark: string | null; initial: string; tone: number }): HTMLElement {
  const node = element('span', mark === null ? `badge tone-${tone}` : 'badge has-mark');

  node.setAttribute('aria-hidden', 'true');

  if (mark === null) {
    node.textContent = initial;

    return node;
  }

  const image = element('img', '');
  image.src = mark;
  image.alt = '';
  image.decoding = 'async';
  node.append(image);

  return node;
}

/** A sentence with its telling part in bold. */
export function noteLine({ text, strong }: SearchNote): HTMLElement {
  const line = element('p', '');
  const start = text.indexOf(strong);

  line.append(text.slice(0, start), element('b', '', strong), text.slice(start + strong.length));

  return line;
}
