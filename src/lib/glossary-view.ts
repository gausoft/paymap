import { searchGlossary } from './glossary-search';
import type { GlossaryEntry } from './glossary-types';

/** Address parameter holding the text searched, so a search can be shared. */
const PARAMETER = 'q';

/** The glossary in the browser: search as you type, and the list of terms that folds on small screens. */
export class GlossaryView {
  private readonly entries: GlossaryEntry[];
  private readonly search: HTMLInputElement;
  private readonly clear: HTMLButtonElement;
  private readonly index: HTMLElement;
  private readonly plurals = new Intl.PluralRules(document.documentElement.lang || 'en');

  constructor(private readonly root: HTMLElement) {
    this.entries = JSON.parse(this.find('[data-glossary-entries]').textContent ?? '[]') as GlossaryEntry[];
    this.search = this.find<HTMLInputElement>('[data-glossary-search]');
    this.clear = this.find<HTMLButtonElement>('[data-glossary-clear]');
    this.index = this.find('[data-glossary-index]');

    this.find('[data-glossary-tools]').hidden = false;
    this.search.value = new URLSearchParams(window.location.search).get(PARAMETER) ?? '';
    this.bind();
    this.render();
    this.revealAnchor();
  }

  private find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);

    if (!element) throw new Error(`Glossary is missing ${selector}`);

    return element;
  }

  private bind(): void {
    this.search.addEventListener('input', () => this.change());
    this.search.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.search.value !== '') {
        event.preventDefault();
        this.reset();
      }
    });
    this.clear.addEventListener('click', () => this.reset());

    const toggle = this.find<HTMLButtonElement>('[data-glossary-toggle]');
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
    });

    window.addEventListener('hashchange', () => this.revealAnchor());
  }

  private render(): void {
    const text = this.search.value.trim();
    const found = new Set(searchGlossary(this.entries, text));

    this.clear.hidden = text === '';
    this.index.hidden = text !== '';
    this.root.querySelectorAll<HTMLElement>('[data-glossary-group]').forEach((group) => this.renderGroup(group, found));
    this.find('[data-glossary-none]').hidden = found.size > 0;
    this.renderCount(found.size);
  }

  /** Shows the matching terms. A last one left alone on its row takes the full width. */
  private renderGroup(group: HTMLElement, found: ReadonlySet<string>): void {
    const terms = [...group.querySelectorAll<HTMLElement>('[data-glossary-term]')];
    terms.forEach((term) => (term.hidden = !found.has(term.id)));

    const shown = terms.filter((term) => !term.hidden);
    terms.forEach((term) => term.classList.toggle('wide', shown.length % 2 === 1 && term === shown.at(-1)));
    group.hidden = shown.length === 0;
  }

  private renderCount(count: number): void {
    const element = this.find('[data-glossary-count]');
    const template = (this.plurals.select(count) === 'one' ? element.dataset['one'] : element.dataset['other']) ?? '';
    const text = template.replace('{count}', String(count));

    if (element.textContent !== text) element.textContent = text;
  }

  private change(): void {
    const url = new URL(window.location.href);
    const text = this.search.value.trim();

    if (text === '') url.searchParams.delete(PARAMETER);
    else url.searchParams.set(PARAMETER, text);

    url.hash = '';
    window.history.replaceState(null, '', url);
    this.render();
  }

  private reset(): void {
    this.search.value = '';
    this.change();
    this.search.focus();
  }

  /** A link to a term the search hides clears the search, then goes to it. */
  private revealAnchor(): void {
    const id = window.location.hash.slice(1);
    const target = id === '' ? null : document.getElementById(id);

    if (target === null || !this.root.contains(target) || target.closest('[hidden]') === null) return;

    this.search.value = '';
    const url = new URL(window.location.href);
    url.searchParams.delete(PARAMETER);
    window.history.replaceState(null, '', url);
    this.render();
    target.scrollIntoView();
    target.focus({ preventScroll: true });
  }
}
