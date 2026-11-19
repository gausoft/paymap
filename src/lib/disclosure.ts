/** Event sent before a header overlay opens, so the others close first. */
export const OVERLAY_EVENT = 'site-overlay-open';

/**
 * A button that shows and hides a panel: Escape and a click outside close it,
 * and focus goes back to the button when the panel closes from the keyboard.
 */
export class Disclosure {
  private readonly button: HTMLButtonElement;
  private readonly panel: HTMLElement;

  constructor(
    private readonly root: HTMLElement,
    private readonly onToggle: (open: boolean) => void = () => {},
  ) {
    this.button = this.findButton();
    this.panel = this.findPanel();

    this.button.addEventListener('click', () => (this.isOpen() ? this.close() : this.open()));
    document.addEventListener('keydown', (event) => this.onKey(event));
    document.addEventListener('click', (event) => {
      if (this.isOpen() && !root.contains(event.target as Node)) this.close();
    });
    document.addEventListener(OVERLAY_EVENT, (event) => {
      if (!root.contains(event.target as Node)) this.close();
    });
  }

  close(): void {
    if (!this.isOpen()) return;

    this.button.setAttribute('aria-expanded', 'false');
    this.panel.hidden = true;
    this.onToggle(false);
  }

  private findButton(): HTMLButtonElement {
    const button = this.root.querySelector<HTMLButtonElement>('button[aria-controls]');

    if (!button) throw new Error('Disclosure is missing its button[aria-controls]');

    return button;
  }

  private findPanel(): HTMLElement {
    const id = this.button.getAttribute('aria-controls') ?? '';
    const panel = document.getElementById(id);

    if (!panel) throw new Error(`Disclosure panel #${id} does not exist`);

    return panel;
  }

  private isOpen(): boolean {
    return this.button.getAttribute('aria-expanded') === 'true';
  }

  private open(): void {
    this.button.dispatchEvent(new CustomEvent(OVERLAY_EVENT, { bubbles: true }));
    this.button.setAttribute('aria-expanded', 'true');
    this.panel.hidden = false;
    this.onToggle(true);
  }

  private onKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.isOpen()) return;

    event.preventDefault();
    this.close();
    this.button.focus();
  }
}
