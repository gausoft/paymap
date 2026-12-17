import { need } from '../../contribute/dom';
import { browserStorage } from './browser-storage';
import { ConversationStore } from './conversation-store';
import { RECORDED_EVENT, panelWasOpen, rememberPanel, resumableId } from './resume';
import { detectVisitorCountry } from './visitor-country';

/** Remembers that the invitation was shown and closed, so a visitor is invited once. */
const INVITED_KEY = 'paymap.assistant.invited';

/** Below this width the panel is a sheet over the page, which then stops scrolling. */
const SHEET = '(max-width: 640px)';

/**
 * The floating button and its panel. The assistant itself, its code and its sheets, is only
 * fetched on the first opening: pages stay as light as before for those who never open it.
 */
export class AssistantLauncher {
  private loading: Promise<void> | null = null;
  /** What the sheet put out of reach, and only that: the mobile menu manages its own. */
  private covered: HTMLElement[] = [];

  constructor(private readonly root: HTMLElement) {
    const invite = need(root, '[data-invite]');

    const waiting = this.label();
    invite.hidden = waiting || browserStorage()?.getItem(INVITED_KEY) !== null;
    root.addEventListener('click', (event) => this.onClick(event));
    root.addEventListener(RECORDED_EVENT, () => this.label());
    // On the document: a click on a bare part of the panel leaves the focus on the page.
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.close();
    });
    // Not as a sheet: it would cover the page the visitor just went to.
    if (panelWasOpen() && !matchMedia(SHEET).matches) this.restore();
  }

  /** The button offers to resume when a conversation is waiting; says whether one is. */
  private label(): boolean {
    const waiting = resumableId(new ConversationStore(browserStorage()).all(), Date.now()) !== null;

    for (const element of this.root.querySelectorAll<HTMLElement>('[data-label-new]')) element.hidden = waiting;
    for (const element of this.root.querySelectorAll<HTMLElement>('[data-label-resume]')) element.hidden = !waiting;

    return waiting;
  }

  private onClick(event: MouseEvent): void {
    const target = event.target instanceof Element ? event.target : null;

    if (target?.closest('[data-launch]')) this.open();
    else if (target?.closest('[data-close]')) this.close();
    else if (target?.closest('[data-dismiss]')) this.forgetInvite();
  }

  private open(): void {
    this.forgetInvite();
    this.toggle(true);
    // The pressed button is now hidden: the focus moves into the panel before anything loads.
    need(this.root, '[data-panel]').focus({ preventScroll: true });
    this.loading ??= this.load();
    this.loading.then(() => this.focusField()).catch((error: unknown) => this.fail(error));
  }

  /** After a reload or a link: the panel is back, the focus stays on the page. */
  private restore(): void {
    this.toggle(true);
    this.loading ??= this.load();
    this.loading.catch((error: unknown) => this.fail(error));
  }

  private close(): void {
    if (need(this.root, '[data-panel]').hidden) return;

    this.toggle(false);
    this.label();
    need<HTMLButtonElement>(this.root, '.asl-launch').focus();
  }

  private toggle(open: boolean): void {
    rememberPanel(open);
    need(this.root, '[data-panel]').hidden = !open;
    need(this.root, '.asl-scrim').hidden = !open;
    need(this.root, '[data-fab]').hidden = !open;
    need(this.root, '.asl-launch').hidden = open;
    need(this.root, '.asl-launch').setAttribute('aria-expanded', String(open));
    this.cover(open && matchMedia(SHEET).matches);
  }

  /** As a sheet the panel is modal: the page behind neither scrolls nor takes the focus. */
  private cover(on: boolean): void {
    document.documentElement.classList.toggle('asl-locked', on);
    need(this.root, '[data-panel]').setAttribute('aria-modal', String(on));

    for (const element of this.covered) element.inert = false;
    this.covered = on ? [...document.body.children].filter((element): element is HTMLElement => element instanceof HTMLElement && element !== this.root && !element.inert) : [];
    for (const element of this.covered) element.inert = true;
  }

  private async load(): Promise<void> {
    need(this.root, '[data-wait]').hidden = false;
    need(this.root, '[data-failed]').hidden = true;
    void detectVisitorCountry();

    const [response, { AssistantChat }] = await Promise.all([fetch(this.root.dataset['source'] ?? ''), import('./assistant-chat')]);

    if (!response.ok) throw new Error(`assistant panel: ${response.status}`);

    const body = need(this.root, '[data-body]');

    body.insertAdjacentHTML('beforeend', await response.text());
    need(this.root, '[data-wait]').hidden = true;
    new AssistantChat(need(body, '[data-assistant]'));
  }

  private focusField(): void {
    const field = [...this.root.querySelectorAll<HTMLTextAreaElement>('[data-body] textarea')].find((element) => element.offsetParent !== null);

    field?.focus({ preventScroll: true });
  }

  /** The next opening tries again. */
  private fail(error: unknown): void {
    console.error(error);
    this.loading = null;
    need(this.root, '[data-wait]').hidden = true;
    need(this.root, '[data-failed]').hidden = false;
  }

  private forgetInvite(): void {
    need(this.root, '[data-invite]').hidden = true;

    try {
      browserStorage()?.setItem(INVITED_KEY, '1');
    } catch {
      // Storage refused: the invitation simply shows again next time.
    }
  }
}
