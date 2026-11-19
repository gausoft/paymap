/** Room left above a section once scrolled to: the sticky tab row and a little air. */
const ACTIVE_OFFSET = 120;
/** Longest smooth scroll after a click, for browsers without the `scrollend` event. */
const SCROLL_LOCK_MS = 1000;

/**
 * The tab row of a provider sheet: marks the tab of the section being read with
 * `aria-current`. The smooth scroll itself is CSS (`scroll-behavior` in site.css).
 */
export class SectionTabs {
  private readonly tabs: HTMLAnchorElement[];
  private readonly sections: HTMLElement[];
  private pending = false;
  /** While a clicked tab scrolls to its section, the sections passed on the way stay unmarked. */
  private locked = false;
  private unlock: number | undefined;

  constructor(private readonly root: HTMLElement) {
    this.tabs = [...root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
    this.sections = this.tabs.flatMap((tab) => document.getElementById(tab.hash.slice(1)) ?? []);

    for (const tab of this.tabs) tab.addEventListener('click', () => this.jump(tab.hash));
    window.addEventListener('scroll', () => this.schedule(), { passive: true });
    window.addEventListener('scrollend', () => this.release());
    this.update();
  }

  private jump(hash: string): void {
    this.mark(hash);
    this.locked = true;
    window.clearTimeout(this.unlock);
    this.unlock = window.setTimeout(() => this.release(), SCROLL_LOCK_MS);
  }

  private release(): void {
    if (!this.locked) return;

    this.locked = false;
    window.clearTimeout(this.unlock);
    this.update();
  }

  private schedule(): void {
    if (this.pending || this.locked) return;

    this.pending = true;
    requestAnimationFrame(() => {
      this.pending = false;
      this.update();
    });
  }

  /** The last section whose top has passed the tab row; the last one once the page bottom is reached. */
  private update(): void {
    const { scrollHeight } = document.documentElement;
    const atBottom = scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= scrollHeight - 2;
    const passed = this.sections.filter((section) => section.getBoundingClientRect().top <= ACTIVE_OFFSET);
    const current = atBottom ? this.sections.at(-1) : passed.at(-1);

    this.mark(current === undefined ? '' : `#${current.id}`);
  }

  private mark(hash: string): void {
    for (const tab of this.tabs) {
      if (tab.hash === hash) tab.setAttribute('aria-current', 'true');
      else tab.removeAttribute('aria-current');
    }

    const current = this.tabs.find((tab) => tab.hash === hash);
    if (current !== undefined) this.reveal(current);
  }

  /** On a narrow screen the row scrolls sideways: bring the current tab into view, without moving the page. */
  private reveal(tab: HTMLAnchorElement): void {
    const row = this.root.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    const overflow = box.left < row.left ? box.left - row.left - 16 : box.right > row.right ? box.right - row.right + 16 : 0;

    if (overflow !== 0) this.root.scrollBy({ left: overflow, behavior: 'smooth' });
  }
}
