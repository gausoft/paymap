import type { Locale } from '../i18n/locales';

/** The element a page always has. A missing one is a bug in the page. */
export function need<T extends HTMLElement | SVGElement = HTMLElement>(root: ParentNode, selector: string): T {
  const found = root.querySelector<T>(selector);
  if (found === null) throw new Error(`Missing element: ${selector}`);

  return found;
}

/** Data written in the page at build time. */
export function pageData<T>(root: ParentNode, selector: string): T {
  return JSON.parse(need(root, selector).textContent) as T;
}

/** Language of the page, as written on its root element. */
export function pageLocale(): Locale {
  return document.documentElement.lang === 'fr' ? 'fr' : 'en';
}

/** A logo, or the initial of a name when there is none. */
export function drawLogo(holder: HTMLElement, name: string, mark: string | null): void {
  if (mark === null) {
    holder.textContent = name.trim().charAt(0).toUpperCase();

    return;
  }

  const image = document.createElement('img');
  image.src = mark;
  image.alt = '';
  holder.replaceChildren(image);
}

/** Writes a text in the summary. */
export function writeRecap(root: ParentNode, row: string, text: string): void {
  need(root, `[data-recap="${row}"]`).textContent = text;
}

/** Name shown next to a ticked radio or checkbox. */
export function pickedLabels(form: HTMLFormElement, field: string): string[] {
  return [...form.querySelectorAll<HTMLInputElement>(`input[name="${field}"]:checked`)].map((input) => input.dataset['label'] ?? '');
}
