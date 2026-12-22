import { eraseMemory, readMemory, writeMemory } from '../memory/memory-store';
import { withoutSearch, withSearch } from '../memory/search-history';

/** Rows shown in the window; the memory keeps more. */
const SHOWN = 5;

/** Sentences of the recent searches block, as the page embeds them. */
export interface RecentStrings {
  readonly recent: string;
  readonly clearRecent: string;
  /** `{term}` is replaced by the search being forgotten. */
  readonly forgetRecent: string;
}

/** The searches this device ran before, shown in the idle search window. Kept on the device only. */
export class RecentSearches {
  constructor(
    private readonly block: HTMLElement,
    private readonly strings: RecentStrings,
    private readonly pick: (term: string) => void,
  ) {
    this.block.addEventListener('click', (event) => this.onClick(event));
  }

  /** Keeps a query the visitor acted on. A query that looks personal is dropped by the memory itself. */
  remember(query: string): void {
    writeMemory(withSearch(readMemory(), query, Date.now()));
  }

  /** Draws the list again from what the device remembers; the block hides when there is nothing. */
  show(): void {
    const searches = readMemory().searches.slice(0, SHOWN);

    this.block.hidden = searches.length === 0;
    this.block.replaceChildren(...(searches.length === 0 ? [] : [this.head(), ...searches.map(({ term }) => this.row(term))]));
  }

  private head(): HTMLElement {
    const head = document.createElement('div');
    const title = document.createElement('span');
    const clear = document.createElement('button');

    head.className = 'recent-head';
    title.textContent = this.strings.recent;
    clear.type = 'button';
    clear.dataset['recentClear'] = '';
    clear.textContent = this.strings.clearRecent;
    head.append(title, clear);

    return head;
  }

  private row(term: string): HTMLElement {
    const row = document.createElement('div');
    const use = document.createElement('button');
    const forget = document.createElement('button');

    row.className = 'recent-row';
    use.type = 'button';
    use.dataset['recentUse'] = term;
    use.textContent = term;
    forget.type = 'button';
    forget.dataset['recentForget'] = term;
    forget.setAttribute('aria-label', this.strings.forgetRecent.replace('{term}', term));
    forget.textContent = '×';
    row.append(use, forget);

    return row;
  }

  private onClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('button') : null;

    if (target === null) return;

    const { recentUse, recentForget } = target.dataset;

    if (recentUse !== undefined) this.pick(recentUse);
    else if (recentForget !== undefined) this.forget(recentForget);
    else if ('recentClear' in target.dataset) this.clearAll();
  }

  private forget(term: string): void {
    writeMemory(withoutSearch(readMemory(), term));
    this.show();
  }

  private clearAll(): void {
    eraseMemory();
    this.show();
  }
}
