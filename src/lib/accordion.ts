/**
 * A section that opens and closes under its heading, drawn by the site in place of a
 * native details element. Follows the ARIA disclosure pattern.
 * Markup expected: `root` holding a `[data-accordion-toggle]` button with aria-expanded
 * and aria-controls, and the panel it names, hidden while closed.
 */
export class Accordion {
  private readonly toggle: HTMLButtonElement;
  private readonly panel: HTMLElement;

  constructor(root: HTMLElement) {
    const toggle = root.querySelector<HTMLButtonElement>('[data-accordion-toggle]');
    const panel = document.getElementById(toggle?.getAttribute('aria-controls') ?? '');
    if (toggle === null || panel === null) throw new Error('Accordion: toggle or panel missing');

    this.toggle = toggle;
    this.panel = panel;

    this.toggle.addEventListener('click', () => this.set(!this.open));
  }

  get open(): boolean {
    return this.toggle.getAttribute('aria-expanded') === 'true';
  }

  private set(open: boolean): void {
    this.toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    this.panel.hidden = !open;
  }
}
