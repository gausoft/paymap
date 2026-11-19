/**
 * A row of buttons where exactly one is on, drawn by the site in place of radio buttons.
 * Follows the ARIA radio group pattern: one tab stop, arrows move and select.
 * Markup expected: `root` with role="radiogroup", buttons with role="radio" and `data-value`.
 */
export class Segmented {
  private readonly buttons: HTMLButtonElement[];

  constructor(root: HTMLElement) {
    this.buttons = [...root.querySelectorAll<HTMLButtonElement>('[role="radio"]')];

    this.buttons.forEach((button, index) => {
      button.addEventListener('click', () => this.select(index, false));
      button.addEventListener('keydown', (event) => this.onKey(event, index));
    });
  }

  get value(): string {
    return this.buttons.find((button) => button.getAttribute('aria-checked') === 'true')?.dataset['value'] ?? '';
  }

  set value(value: string) {
    const index = this.buttons.findIndex((button) => button.dataset['value'] === value);
    if (index >= 0) this.select(index, false);
  }

  private onKey(event: KeyboardEvent, index: number): void {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined) return;

    event.preventDefault();
    this.select((index + step + this.buttons.length) % this.buttons.length, true);
  }

  private select(index: number, focus: boolean): void {
    this.buttons.forEach((button, position) => {
      button.setAttribute('aria-checked', String(position === index));
      button.tabIndex = position === index ? 0 : -1;
    });

    if (focus) this.buttons[index]?.focus();
  }
}
