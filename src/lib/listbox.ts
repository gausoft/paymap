import type { ListboxGroup, ListboxOption, ListboxSettings } from './listbox-types';
import { normalise } from './search-match';

/** Typed letters within this delay add up to one search: "se" finds Sénégal, accents aside. */
const TYPEAHEAD_MS = 600;

let uid = 0;

/**
 * A drop-down list drawn by the site, never by the browser: a trigger button and a
 * floating list that follows the ARIA listbox pattern (arrows, Home, End, Enter,
 * Escape, type to jump). Markup expected inside `root`:
 * `[data-listbox-trigger]` (a button) and `[data-listbox-list]` (an empty element).
 *
 * With `max` above 1 the list takes several choices: a press ticks or unticks an option and
 * the list stays open; once `max` are ticked the others are disabled, and the last one
 * ticked cannot be removed, so there is always an answer, unless `optional` is set.
 */
export class Listbox {
  private readonly trigger: HTMLButtonElement;
  private readonly list: HTMLElement;
  private readonly id: string;
  private options: ListboxOption[] = [];
  private values: string[] = [];
  private active = -1;
  private typed = '';
  private typedAt = 0;

  constructor(
    private readonly root: HTMLElement,
    private readonly onChange: (values: string[]) => void,
    private readonly settings: ListboxSettings = {},
  ) {
    this.trigger = this.part<HTMLButtonElement>('[data-listbox-trigger]');
    this.list = this.part('[data-listbox-list]');
    this.id = `listbox-${(uid += 1)}`;

    if (this.max > 1) this.list.setAttribute('aria-multiselectable', 'true');

    this.list.id = this.id;
    this.list.setAttribute('role', 'listbox');
    this.list.tabIndex = -1;
    this.list.hidden = true;
    this.trigger.setAttribute('aria-haspopup', 'listbox');
    this.trigger.setAttribute('aria-expanded', 'false');
    this.trigger.setAttribute('aria-controls', this.id);

    this.bind();
  }

  /** Replaces the choices; `values` are the ones shown as selected. */
  setOptions(groups: readonly ListboxGroup[], values: readonly string[]): void {
    this.options = groups.flatMap((group) => group.options);
    this.values = [...values];
    this.list.replaceChildren(...this.hint(), ...groups.map((group) => this.group(group)));
  }

  private get max(): number {
    return this.settings.max ?? 1;
  }

  /** The line above the options that says how many can be ticked, read with the list. */
  private hint(): HTMLElement[] {
    if (this.settings.hint === undefined) return [];

    const hint = document.createElement('p');
    hint.id = `${this.id}-hint`;
    hint.className = 'listbox-hint';
    hint.textContent = this.settings.hint;
    this.list.setAttribute('aria-describedby', hint.id);

    return [hint];
  }

  private part<T extends HTMLElement = HTMLElement>(selector: string): T {
    const element = this.root.querySelector<T>(selector);
    if (element === null) throw new Error(`Listbox: ${selector} is missing`);

    return element;
  }

  private bind(): void {
    this.trigger.addEventListener('click', () => (this.list.hidden ? this.open() : this.close(true)));
    this.trigger.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
      event.preventDefault();
      this.open();
    });

    this.list.addEventListener('keydown', (event) => this.onKey(event));
    this.list.addEventListener('click', (event) => {
      const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
      if (option !== null) this.choose(Number(option.dataset['index']));
    });

    document.addEventListener('pointerdown', (event) => {
      if (!this.list.hidden && !this.root.contains(event.target as Node)) this.close(false);
    });
  }

  private group(group: ListboxGroup): HTMLElement {
    const element = document.createElement('div');
    element.className = 'listbox-group';
    element.setAttribute('role', 'group');
    if (group.name !== undefined) element.setAttribute('aria-label', group.name);

    element.append(...group.options.map((option) => this.option(option)));

    return element;
  }

  private option(option: ListboxOption): HTMLElement {
    const index = this.options.indexOf(option);
    const element = document.createElement('div');

    element.id = `${this.id}-o${index}`;
    element.className = 'listbox-option';
    element.dataset['index'] = String(index);
    element.setAttribute('role', 'option');
    this.mark(element, option.value);

    if (option.image !== undefined) {
      const image = new Image();
      image.src = option.image;
      image.alt = '';
      image.className = 'listbox-image';
      element.append(image);
    } else if (option.badge !== undefined) {
      const badge = document.createElement('span');
      badge.className = 'listbox-badge';
      badge.setAttribute('aria-hidden', 'true');
      badge.innerHTML = option.badge;
      element.append(badge);
    }

    const label = document.createElement('span');
    label.className = 'listbox-label';
    label.textContent = option.label;
    element.append(label);

    return element;
  }

  private open(): void {
    this.list.hidden = false;
    this.trigger.setAttribute('aria-expanded', 'true');
    this.list.focus({ preventScroll: true });
    this.highlight(Math.max(0, this.options.findIndex((option) => this.values.includes(option.value))));
  }

  private close(refocus: boolean): void {
    this.list.hidden = true;
    this.trigger.setAttribute('aria-expanded', 'false');
    this.list.removeAttribute('aria-activedescendant');

    if (refocus) this.trigger.focus();
  }

  private onKey(event: KeyboardEvent): void {
    const last = this.options.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, this.active + 1),
      ArrowUp: Math.max(0, this.active - 1),
      Home: 0,
      End: last,
    };
    const move = moves[event.key];

    if (move !== undefined) {
      event.preventDefault();
      this.highlight(move);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.choose(this.active);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      this.close(true);
    } else if (event.key === 'Tab') {
      this.close(false);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      this.typeahead(event.key);
    }
  }

  private highlight(index: number): void {
    const previous = this.list.querySelector('.is-active');
    const next = this.list.querySelector<HTMLElement>(`[data-index="${index}"]`);

    previous?.classList.remove('is-active');
    this.active = index;
    if (next === null) return;

    next.classList.add('is-active');
    this.list.setAttribute('aria-activedescendant', next.id);
    next.scrollIntoView({ block: 'nearest' });
  }

  private typeahead(key: string): void {
    const now = Date.now();
    this.typed = normalise(now - this.typedAt < TYPEAHEAD_MS ? this.typed + key : key);
    this.typedAt = now;

    const found = this.options.findIndex((option) => normalise(option.label).startsWith(this.typed));
    if (found >= 0) this.highlight(found);
  }

  private choose(index: number): void {
    const option = this.options[index];
    if (option === undefined) return;

    const next = this.max === 1 ? [option.value] : this.toggled(option.value);
    if (next === null) return;

    this.values = next;
    this.list.querySelectorAll<HTMLElement>('[role="option"]').forEach((element) => {
      this.mark(element, this.options[Number(element.dataset['index'])]?.value ?? '');
    });

    if (this.max === 1) this.close(true);
    this.onChange([...this.values]);
  }

  /** The ticked values once `value` is pressed, or `null` when the press changes nothing. */
  private toggled(value: string): string[] | null {
    if (this.values.includes(value)) {
      return this.values.length === 1 && this.settings.optional !== true ? null : this.values.filter((entry) => entry !== value);
    }

    return this.values.length >= this.max ? null : [...this.values, value];
  }

  private mark(element: HTMLElement, value: string): void {
    const selected = this.values.includes(value);
    const full = this.max > 1 && this.values.length >= this.max;

    element.setAttribute('aria-selected', String(selected));
    if (full && !selected) element.setAttribute('aria-disabled', 'true');
    else element.removeAttribute('aria-disabled');
  }
}
