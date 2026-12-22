import { reportSearch } from '../lib/analytics';
import { OVERLAY_EVENT } from '../lib/disclosure';
import { badge, noteLine } from './elements';
import type { SearchPayload } from './payload-types';
import { RecentSearches, type RecentStrings } from './recent-searches';
import { renderResults } from './render-results';
import { fill, searchView } from './view';
import type { EmptyView, SearchNote, SearchView, ViewStrings } from './view-types';

/** Sentences of the window, as the page embeds them. */
export interface WindowStrings extends ViewStrings, RecentStrings {
  readonly providers: string;
  readonly glossary: string;
  readonly found: { readonly one: string; readonly other: string };
  readonly partial: string;
  readonly more: { readonly one: string; readonly other: string };
  readonly loading: string;
  readonly unavailable: string;
  readonly unavailableHint: string;
}

/** Logos shown before anything is typed. */
const IDLE_LOGOS = 4;

/** The search window: loads its data when first opened, then answers each keystroke in the browser. */
export class SearchWindow {
  private readonly input: HTMLInputElement;
  private readonly list: HTMLElement;
  private readonly strings: WindowStrings;
  private readonly recent: RecentSearches;
  private payload: SearchPayload | null = null;
  private loading: Promise<void> | null = null;
  private failed = false;
  private options: HTMLElement[] = [];
  private active = -1;
  private unfolded = false;

  constructor(private readonly dialog: HTMLDialogElement) {
    this.input = this.find<HTMLInputElement>('[data-search-input]');
    this.list = this.find('[data-search-list]');
    this.strings = JSON.parse(this.find('[data-search-strings]').textContent ?? '{}') as WindowStrings;

    this.recent = new RecentSearches(this.find('[data-search-recent]'), this.strings, (term) => this.reuse(term));
    this.input.addEventListener('input', () => this.changed());
    this.input.addEventListener('keydown', (event) => this.onKey(event));
    this.find('[data-search-clear]').addEventListener('click', () => this.clear());
    dialog.querySelectorAll('[data-search-close]').forEach((button) => button.addEventListener('click', () => dialog.close()));
    this.list.addEventListener('click', (event) => this.onListClick(event));
    this.list.addEventListener('mousemove', (event) => this.onHover(event));
    this.closeOnBackdrop();
  }

  open(): void {
    if (this.dialog.open) return;

    document.dispatchEvent(new CustomEvent(OVERLAY_EVENT));
    this.dialog.showModal();
    // Focus in the same tap, or phones keep the keyboard closed.
    this.input.focus();
    this.input.select();
    this.showLogos();
    this.recent.show();
    this.render();
    void this.load();
  }

  /** Fetches the search data once; a failed load is tried again the next time the window opens. */
  load(): Promise<void> {
    this.loading ??= this.fetchPayload();

    return this.loading;
  }

  private async fetchPayload(): Promise<void> {
    this.failed = false;

    try {
      const response = await fetch(this.dialog.dataset['searchUrl'] ?? '');
      if (!response.ok) throw new Error(`Search data answered ${response.status}`);
      this.payload = (await response.json()) as SearchPayload;
    } catch {
      this.failed = true;
      this.loading = null;
    }

    this.showLogos();
    this.render();
  }

  /** Closes on a click on the backdrop, not when a text selection started in the field ends outside it. */
  private closeOnBackdrop(): void {
    let pressedOnBackdrop = false;

    this.dialog.addEventListener('pointerdown', (event) => (pressedOnBackdrop = event.target === this.dialog));
    this.dialog.addEventListener('click', (event) => {
      if (pressedOnBackdrop && event.target === this.dialog) this.dialog.close();
    });
  }

  private changed(): void {
    this.unfolded = false;
    this.list.scrollTop = 0;
    this.render();
  }

  /** A search from the recent list runs again in the field. */
  private reuse(term: string): void {
    this.input.value = term;
    this.input.focus();
    this.changed();
  }

  private clear(): void {
    this.input.value = '';
    this.input.focus();
    this.changed();
  }

  private render(): void {
    const query = this.input.value.trim();
    const view = this.viewOf(query);

    if (this.payload !== null) reportSearch(query, view === null ? 0 : view.total + view.terms.length, 'window');

    this.list.replaceChildren(...(view === null ? [] : renderResults(view, this.labels(view))));
    this.options = [...this.list.querySelectorAll<HTMLElement>('[role="option"]')];
    this.options.forEach((option, index) => (option.id = `site-search-option-${index}`));
    this.select(this.options.length > 0 ? 0 : -1);

    this.find('[data-search-clear]').hidden = query === '';
    this.find('[data-search-idle]').hidden = query !== '';
    this.list.hidden = this.options.length === 0;
    this.input.setAttribute('aria-expanded', String(this.options.length > 0));
    this.showNotes(view?.notes ?? []);
    this.showEmpty(view?.empty ?? null);
    this.announce(view);
  }

  /** What to show for a query, or `null` before anything is typed. */
  private viewOf(query: string): SearchView | null {
    if (query === '') return null;
    if (this.payload !== null) return searchView(this.payload, this.strings, query, this.unfolded);

    const { loading, unavailable, unavailableHint } = this.strings;
    const empty: EmptyView = this.failed ? { title: unavailable, hint: unavailableHint, suggest: false } : { title: loading, hint: '', suggest: false };

    return { notes: [], providers: [], total: 0, sections: [], terms: [], empty };
  }

  private labels(view: SearchView): { providers: string; glossary: string; count: string; more: string | null } {
    const { providers, glossary, partial, more } = this.strings;
    const hidden = view.total - view.providers.length;
    const count = hidden === 0 ? String(view.total) : fill(partial, { shown: String(view.providers.length), total: String(view.total) });

    return { providers, glossary, count, more: hidden === 0 ? null : fill(hidden === 1 ? more.one : more.other, { count: String(hidden) }) };
  }

  private showNotes(notes: readonly SearchNote[]): void {
    const box = this.find('[data-search-notes]');

    box.hidden = notes.length === 0;
    box.replaceChildren(...notes.map(noteLine));
  }

  private showEmpty(empty: EmptyView | null): void {
    this.find('[data-search-empty]').hidden = empty === null;
    if (empty === null) return;

    this.find('[data-search-empty-title]').textContent = empty.title;
    this.find('[data-search-empty-hint]').textContent = empty.hint;
    this.find('[data-search-suggest]').hidden = !empty.suggest;
  }

  private announce(view: SearchView | null): void {
    const { one, other } = this.strings.found;
    const count = view === null ? 0 : view.total + view.terms.length;
    const found = view === null ? '' : (view.empty?.title ?? fill(count === 1 ? one : other, { count: String(count) }));

    this.find('[data-search-status]').textContent = view === null ? '' : [...view.notes.map(({ text }) => text), found].join(' ');
  }

  /** A few logos picked anew each time, so none is favoured. */
  private showLogos(): void {
    const marked = Object.values(this.payload?.cards ?? {}).filter((card) => card.mark !== null);
    const picked = shuffle(marked).slice(0, IDLE_LOGOS);

    this.find('[data-search-logos]').replaceChildren(...picked.map(badge));
  }

  private onListClick(event: MouseEvent): void {
    const option = optionOf(event);
    if (option === null) return;

    if ('searchMore' in option.dataset) {
      this.unfold();
      return;
    }

    this.recent.remember(this.input.value);

    // A section of the page already open only scrolls: the window has to leave.
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) this.dialog.close();
  }

  private onHover(event: MouseEvent): void {
    const option = optionOf(event);

    if (option !== null && this.options[this.active] !== option) this.select(this.options.indexOf(option), false);
  }

  private unfold(): void {
    const from = this.active;

    this.unfolded = true;
    this.render();
    this.select(Math.min(from, this.options.length - 1));
    this.input.focus();
  }

  private onKey(event: KeyboardEvent): void {
    const count = this.options.length;

    if (event.isComposing) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.dialog.close();
    } else if (event.key === 'ArrowDown' && count > 0) {
      event.preventDefault();
      this.select((this.active + 1) % count);
    } else if (event.key === 'ArrowUp' && count > 0) {
      event.preventDefault();
      this.select((this.active - 1 + count) % count);
    } else if (event.key === 'Enter') {
      this.choose(event);
    }
  }

  private choose(event: KeyboardEvent): void {
    const option = this.options[this.active];
    if (!option) return;

    event.preventDefault();

    const aside = event.metaKey || event.ctrlKey || event.shiftKey;
    if (aside && option instanceof HTMLAnchorElement) window.open(option.href, '_blank', 'noopener');
    else option.click();
  }

  private select(index: number, reveal = true): void {
    const option = this.options[index];

    this.active = option ? index : -1;
    this.options.forEach((item) => item.setAttribute('aria-selected', String(item === option)));

    if (!option) {
      this.input.removeAttribute('aria-activedescendant');
      return;
    }

    this.input.setAttribute('aria-activedescendant', option.id);
    if (!reveal) return;

    // The first row brings its group name back into view.
    if (index === 0) this.list.scrollTop = 0;
    else option.scrollIntoView({ block: 'nearest' });
  }

  private find<T extends HTMLElement = HTMLElement>(selector: string): T {
    const found = this.dialog.querySelector<T>(selector);

    if (!found) throw new Error(`Search dialog is missing ${selector}`);

    return found;
  }
}

function optionOf(event: Event): HTMLElement | null {
  return event.target instanceof Element ? event.target.closest<HTMLElement>('[role="option"]') : null;
}

function shuffle<T>(items: readonly T[]): T[] {
  return items
    .map((item) => ({ item, order: Math.random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ item }) => item);
}
