import { tokens } from '../search/text';
import { need } from './dom';
import type { PickerOption } from './types';

/** Lines shown at once. */
const SHOWN = 8;

/** A field that filters a list as the visitor types, worked with the mouse or the keyboard. */
export class Picker {
  private readonly input: HTMLInputElement;

  private readonly panel: HTMLElement;

  private readonly list: HTMLElement;

  private readonly none: HTMLElement;

  private options: readonly PickerOption[] = [];

  private matches: readonly PickerOption[] = [];

  private active = -1;

  constructor(
    private readonly root: HTMLElement,
    private readonly onPick: (id: string) => void,
  ) {
    this.input = need(root, '[data-picker-input]');
    this.panel = need(root, '[data-picker-panel]');
    this.list = need(root, '[data-picker-list]');
    this.none = need(root, '[data-picker-none]');

    this.input.addEventListener('input', () => this.open());
    this.input.addEventListener('click', () => this.open());
    this.input.addEventListener('keydown', (event) => this.onKey(event));
    this.list.addEventListener('pointerdown', (event) => event.preventDefault());
    this.list.addEventListener('click', (event) => this.onClick(event));
    root.addEventListener('focusout', (event) => {
      if (!(event.relatedTarget instanceof Node) || !root.contains(event.relatedTarget)) this.close();
    });
  }

  setOptions(options: readonly PickerOption[]): void {
    this.options = options;
  }

  setHidden(hidden: boolean): void {
    this.root.hidden = hidden;
  }

  focus(): void {
    this.input.focus();
    this.open();
  }

  clear(): void {
    this.input.value = '';
    this.close();
  }

  private open(): void {
    const words = tokens(this.input.value).map(({ plain }) => plain);
    const fits = (option: PickerOption): boolean => {
      const own = tokens(`${option.label} ${option.detail}`).map(({ plain }) => plain);

      return words.every((word) => own.some((candidate) => candidate.includes(word)));
    };

    this.matches = this.options.filter(fits).slice(0, SHOWN);
    this.active = words.length > 0 && this.matches.length > 0 ? 0 : -1;
    this.list.replaceChildren(...this.matches.map((option, index) => this.line(option, index)));
    this.none.hidden = this.matches.length > 0;
    this.panel.hidden = false;
    this.input.setAttribute('aria-expanded', 'true');
    this.mark();
  }

  private line(option: PickerOption, index: number): HTMLElement {
    const line = document.createElement('li');
    line.id = `${this.list.id}-${index}`;
    line.setAttribute('role', 'option');
    line.dataset['index'] = String(index);

    if (option.image !== null) {
      const image = document.createElement('img');
      image.src = option.image;
      image.alt = '';
      line.append(image);
    }

    const label = document.createElement('span');
    label.textContent = option.label;
    const detail = document.createElement('small');
    detail.textContent = option.detail;
    line.append(label, detail);

    return line;
  }

  private mark(): void {
    [...this.list.children].forEach((line, index) => line.setAttribute('aria-selected', String(index === this.active)));

    const current = this.list.children[this.active];
    if (current === undefined) {
      this.input.removeAttribute('aria-activedescendant');
    } else {
      this.input.setAttribute('aria-activedescendant', current.id);
      current.scrollIntoView({ block: 'nearest' });
    }
  }

  private onKey(event: KeyboardEvent): void {
    if (event.key === 'Escape' && !this.panel.hidden) {
      event.preventDefault();
      this.close();
    } else if (event.key === 'Enter') {
      // Never sends the form from a search field.
      event.preventDefault();
      if (!this.panel.hidden) this.pick(this.active);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.move(event.key === 'ArrowDown' ? 1 : -1);
    }
  }

  /** The first press opens the list on its first line. */
  private move(by: number): void {
    const opening = this.panel.hidden;
    if (opening) this.open();

    this.active = opening ? 0 : Math.max(0, Math.min(this.active + by, this.matches.length - 1));
    this.mark();
  }

  private onClick(event: MouseEvent): void {
    const line = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-index]') : null;

    if (line !== null) this.pick(Number(line.dataset['index']));
  }

  private pick(index: number): void {
    const option = this.matches[index];
    if (option === undefined) return;

    this.clear();
    this.onPick(option.id);
  }

  private close(): void {
    this.panel.hidden = true;
    this.input.setAttribute('aria-expanded', 'false');
    this.input.removeAttribute('aria-activedescendant');
  }
}
