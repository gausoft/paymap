import { DEFAULT_LAYOUT, LAYOUT_KEY, LAYOUTS } from './catalogue-constants';
import type { CatalogueLayout } from './catalogue-types';

/**
 * The list and grid switch of the catalogue. The layout is a preference, not a filter: it stays
 * out of the address and is kept in the browser, so the next visit opens the same way.
 */
export function bindLayout(root: HTMLElement): void {
  const list = root.querySelector<HTMLElement>('[data-catalogue-list]');
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-layout]')];

  if (list === null) return;

  const show = (layout: CatalogueLayout): void => {
    list.dataset['layout'] = layout;
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset['layout'] === layout)));
  };

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      const layout = parseLayout(button.dataset['layout'] ?? null);
      show(layout);
      remember(layout);
    });
  });

  show(parseLayout(recall()));
}

/** A stored or clicked value, the default when it is missing or unknown. */
export function parseLayout(value: string | null): CatalogueLayout {
  return LAYOUTS.find((layout) => layout === value) ?? DEFAULT_LAYOUT;
}

/** Storage can be blocked (private browsing, strict settings): the default layout then applies. */
function recall(): string | null {
  try {
    return window.localStorage.getItem(LAYOUT_KEY);
  } catch {
    return null;
  }
}

function remember(layout: CatalogueLayout): void {
  try {
    window.localStorage.setItem(LAYOUT_KEY, layout);
  } catch {
    // The choice then lasts for this page only.
  }
}
