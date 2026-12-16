import { reportCatalogueChange } from './analytics-filters';
import { CatalogueAdd } from './catalogue-add';
import { addressSearch, EMPTY_QUERY, readAddress } from './catalogue-address';
import { catalogueChips, withoutChip } from './catalogue-chips';
import { FAMILY_ORDER, PAGE, SORTS } from './catalogue-constants';
import { filterCatalogue } from './catalogue-filter';
import type { CatalogueItem, CatalogueLabels, CatalogueOffers, CatalogueQuery, Family } from './catalogue-types';
import { withCountry } from './offer-wishes';

/**
 * The catalogue toolbar in the browser: family filter, search by name, sort, the removable
 * country and method chips with "Add a country", the profile chip, and "Show more". Every card
 * is in the page from the build; this only orders, hides and shows them. The choice is kept in
 * the address (`?offer=CI.card&offer=SN&family=wallet&q=pay`) so it can be shared.
 */
export class CatalogueView {
  private readonly items: CatalogueItem[];
  private readonly labels: CatalogueLabels;
  private readonly choices: CatalogueOffers;
  private readonly add: CatalogueAdd;
  private readonly list: HTMLElement;
  private readonly search: HTMLInputElement;
  private readonly cards = new Map<string, HTMLElement>();
  /** French says "0 service", English "0 providers": the page language decides. */
  private readonly plurals = new Intl.PluralRules(document.documentElement.lang || 'en');
  private query: CatalogueQuery;
  private limit = PAGE;
  /** Matching items in display order, as last rendered. */
  private matches: CatalogueItem[] = [];
  /** How many of the pairs asked for the matches meet. */
  private answered = 0;
  private order = '';

  constructor(private readonly root: HTMLElement) {
    this.items = this.readJson<CatalogueItem[]>('[data-catalogue-items]', '[]');
    this.labels = this.readJson<CatalogueLabels>('[data-catalogue-labels]', '{}');
    this.choices = this.readJson<CatalogueOffers>('[data-catalogue-offers]', '{"countries":[],"methods":[],"kinds":{}}');
    this.add = new CatalogueAdd(this.find<HTMLElement>('[data-catalogue-add]'), this.choices, this.items, (country, methods) =>
      this.change({ wishes: withCountry(this.query.wishes, country, methods) }),
    );
    this.list = this.find<HTMLElement>('[data-catalogue-list]');
    this.search = this.find<HTMLInputElement>('[data-catalogue-search]');
    this.root.querySelectorAll<HTMLElement>('[data-slug]').forEach((card) => this.cards.set(card.dataset['slug'] ?? '', card));
    this.query = readAddress(window.location.search, (family) => this.offers(family));

    this.bind();
    this.find<HTMLElement>('[data-catalogue-tools]').hidden = false;
    this.search.value = this.query.text;
    this.render();
  }

  /** Items and labels come from JSON written at build time from validated records. */
  private readJson<T>(selector: string, fallback: string): T {
    const json = this.find<HTMLScriptElement>(selector).textContent ?? fallback;

    return JSON.parse(json) as T;
  }

  private find<T extends Element>(selector: string): T {
    const element = this.root.querySelector<T>(selector);

    if (!element) throw new Error(`Catalogue is missing ${selector}`);

    return element;
  }

  /** A family from the address counts only if the page offers it as a filter. */
  private offers(family: Family): boolean {
    return this.root.querySelector(`[data-family="${family}"]`) !== null;
  }

  private bind(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-family]').forEach((button) => {
      button.addEventListener('click', () => this.change({ family: FAMILY_ORDER.find((value) => value === button.dataset['family']) ?? null }));
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach((button) => {
      button.addEventListener('click', () => this.change({ sort: SORTS.find((value) => value === button.dataset['sort']) ?? 'name' }));
    });

    this.search.addEventListener('input', () => this.change({ text: this.search.value }));
    this.find<HTMLButtonElement>('[data-catalogue-more]').addEventListener('click', () => this.showMore());
    this.find<HTMLButtonElement>('[data-catalogue-reset]').addEventListener('click', () => this.reset());
  }

  private render(): void {
    ({ matches: this.matches, answered: this.answered } = filterCatalogue(this.items, this.query));

    this.arrange();
    this.renderControls();
    this.renderChips();
    this.add.update(this.query.wishes);
    this.renderPartial();
    this.renderFooter(this.matches.length);
  }

  /** Puts the matching cards first, in display order, and shows the current page of them. */
  private arrange(): void {
    const order = this.matches.map((item) => item.slug).join(' ');

    if (order !== this.order) {
      for (const item of this.matches) {
        const card = this.cards.get(item.slug);
        if (card) this.list.append(card);
      }

      this.order = order;
    }

    const shown = new Set(this.matches.slice(0, this.limit).map((item) => item.slug));
    this.cards.forEach((card, slug) => (card.hidden = !shown.has(slug)));
  }

  private renderControls(): void {
    this.root.querySelectorAll<HTMLButtonElement>('[data-family]').forEach((button) => {
      button.setAttribute('aria-pressed', String((button.dataset['family'] || null) === this.query.family));
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset['sort'] === this.query.sort));
    });
  }

  /** Rebuilt on each change: one chip per pair and one for the profile, each removing its own filter. */
  private renderChips(): void {
    const row = this.find<HTMLElement>('[data-catalogue-chips]');
    const remove = row.dataset['remove'] ?? '{label}';
    const chips = catalogueChips(this.query, this.labels, (code) => this.choices.countries.find((country) => country.code === code)?.name ?? code);

    row.replaceChildren(
      ...chips.map((chip) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', remove.replace('{label}', () => chip.name));
        button.addEventListener('click', () => this.change(withoutChip(this.query, chip.filter)));

        if (chip.flag !== undefined) button.append(this.flag(chip.flag));
        button.append(chip.label, this.cross());

        return button;
      }),
    );
    row.hidden = chips.length === 0;
  }

  /** Says so when no provider meets every pair asked for and the cards meet only some of them. */
  private renderPartial(): void {
    const line = this.find<HTMLElement>('[data-catalogue-partial]');
    const asked = this.query.wishes.length;

    line.hidden = this.matches.length === 0 || this.answered >= asked;
    line.textContent = (line.dataset['template'] ?? '').replace('{k}', String(this.answered)).replace('{t}', String(asked));
  }

  private flag(src: string): HTMLImageElement {
    const image = document.createElement('img');
    image.src = src;
    image.alt = '';
    image.width = 28;
    image.height = 28;

    return image;
  }

  private cross(): HTMLSpanElement {
    const mark = document.createElement('span');
    mark.className = 'cross';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = '×';

    return mark;
  }

  /** "27 verified providers", or "02 of 27 verified providers" while a filter is on. */
  private renderCount(count: number): void {
    const line = this.root.querySelector<HTMLElement>('[data-catalogue-count]');
    if (!line) return;

    const total = Number(line.dataset['total']);
    const number = document.createElement('strong');
    number.textContent = String(count).padStart(2, '0');
    const shown = count === total;
    const label = this.plurals.select(total) === 'one' ? line.dataset['one'] : line.dataset['other'];

    line.replaceChildren(number, shown ? ` ${label}` : ` ${line.dataset['of']} ${String(total).padStart(2, '0')} ${label}`);
  }

  private renderFooter(count: number): void {
    const status = this.find<HTMLElement>('[data-catalogue-status]');
    const template = this.plurals.select(count) === 'one' ? status.dataset['one'] : status.dataset['other'];
    status.textContent = (template ?? '').replace('{count}', String(count));

    this.renderCount(count);

    this.find<HTMLElement>('[data-catalogue-more]').hidden = count <= this.limit;

    const none = this.find<HTMLElement>('[data-catalogue-none]');
    const title = this.find<HTMLElement>('[data-catalogue-none-title]');
    none.hidden = count > 0;
    const text = this.query.text.trim();
    const wording = text === '' ? title.dataset['filters'] : title.dataset['template'];
    title.textContent = (wording ?? '').replace('{query}', () => text);
  }

  private change(next: Partial<CatalogueQuery>): void {
    const before = this.query;

    this.query = { ...this.query, ...next };
    this.limit = PAGE;

    this.writeAddress();
    this.render();

    reportCatalogueChange(before, this.query, this.matches.length);
  }

  private writeAddress(): void {
    const search = addressSearch(this.query);

    window.history.replaceState(null, '', search === '' ? window.location.pathname : search);
  }

  /** Reveals the next page of cards and moves focus to the first new one, so keyboard users carry on reading. */
  private showMore(): void {
    const first = this.matches[this.limit];

    this.limit += PAGE;
    this.render();

    if (first) this.cards.get(first.slug)?.querySelector<HTMLAnchorElement>('a')?.focus();
  }

  private reset(): void {
    this.search.value = '';
    this.change({ ...EMPTY_QUERY, sort: this.query.sort });
    this.search.focus();
  }
}
