import { Accordion } from './accordion';

/** Binds every accordion of the page once. */
export function bindAccordions(): void {
  document.querySelectorAll<HTMLElement>('[data-accordion]:not([data-bound])').forEach((root) => {
    root.dataset['bound'] = 'true';
    new Accordion(root);
  });
}
