import { need } from '../../contribute/dom';

/** The two screens of the assistant, home and conversation, and what the visitor can press on them. */
export class ChatScreen {
  constructor(private readonly root: HTMLElement) {}

  /** The conversation screen replaces the home screen, titled with the first message. */
  showChat(title: string): void {
    need(this.root, '[data-home]').hidden = true;
    need(this.root, '[data-chat]').hidden = false;
    // In the floating panel the page stays where the visitor was.
    if (this.root.closest('[data-launcher]') === null) window.scrollTo({ top: 0 });
    this.focusInput();

    for (const element of this.root.querySelectorAll<HTMLElement>('[data-title]')) element.textContent = title;
  }

  showHome(): void {
    need(this.root, '[data-chat]').hidden = true;
    need(this.root, '[data-home]').hidden = false;
    need<HTMLTextAreaElement>(this.root, '[data-home] textarea').focus();
  }

  /** A conversation reopened by itself leaves the focus to the page. */
  releaseFocus(): void {
    const focused = document.activeElement;

    if (focused instanceof HTMLElement && this.thread().closest('[data-assistant]')?.contains(focused)) focused.blur();
  }

  focusInput(): void {
    need<HTMLTextAreaElement>(this.root, '[data-chat] textarea').focus({ preventScroll: true });
  }

  /** While the assistant works, the send buttons are off and the live region waits for whole messages. */
  setBusy(busy: boolean): void {
    this.thread().setAttribute('aria-busy', String(busy));
    this.root.querySelectorAll<HTMLButtonElement>('[data-compose] .send').forEach((button) => (button.disabled = busy));
  }

  thread(): HTMLElement {
    return need(this.root, '[data-thread]');
  }

  scroller(): HTMLElement {
    return need(this.root, '[data-scroll]');
  }
}
