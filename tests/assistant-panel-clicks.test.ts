// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bindChat } from '../src/assistant/ui/chat-events';
import type { ChatActions } from '../src/assistant/ui/chat-types';

/** The attributes the floating panel really puts around the chat, read from its component. */
const container = (): string[] => {
  const source = readFileSync('src/components/assistant/AssistantLauncher.astro', 'utf8');
  const tag = source.match(/<div class="asl" [^\n]*>/u)?.[0] ?? '';

  return [...tag.matchAll(/\s(data-[a-z-]+)/gu)].map(([, name = '']) => name);
};

const CHAT = `
  <form data-compose><textarea></textarea></form>
  <button data-action="confirm"></button>
  <button data-action="skip"></button>
  <button data-action="reset"></button>
  <button data-action="history"></button>
  <button data-action="others"></button>
  <button data-action="others-back"></button>
  <button class="opt"></button>
  <button data-conversation="a"></button>
  <button data-delete="b"></button>`;

const actions = (): ChatActions => ({
  isBusy: () => false,
  send: vi.fn(),
  toggle: vi.fn(),
  confirm: vi.fn(),
  skip: vi.fn(),
  reset: vi.fn(),
  open: vi.fn(),
  forget: vi.fn(),
  toggleHistory: vi.fn(),
  listOthers: vi.fn(),
});

describe('the buttons of the chat in the floating panel', () => {
  let chat: ChatActions;

  const press = (selector: string): void => document.querySelector<HTMLElement>(selector)?.click();

  beforeEach(() => {
    const panel = document.createElement('div');
    for (const name of container()) panel.setAttribute(name, '');
    panel.innerHTML = `<div data-assistant>${CHAT}</div>`;
    document.body.replaceChildren(panel);

    chat = actions();
    bindChat(panel.querySelector<HTMLElement>('[data-assistant]') as HTMLElement, chat);
  });

  it('is surrounded by the attributes of the panel', () => {
    expect(container()).toContain('data-launcher');
  });

  it('opens and leaves the list of other conversations', () => {
    press('[data-action="others"]');
    press('[data-action="others-back"]');

    expect(chat.listOthers).toHaveBeenNthCalledWith(1, true);
    expect(chat.listOthers).toHaveBeenNthCalledWith(2, false);
  });

  it('confirms, skips, starts again and shows the history', () => {
    press('[data-action="confirm"]');
    press('[data-action="skip"]');
    press('[data-action="reset"]');
    press('[data-action="history"]');
    press('.opt');

    expect(chat.confirm).toHaveBeenCalledOnce();
    expect(chat.skip).toHaveBeenCalledOnce();
    expect(chat.reset).toHaveBeenCalledOnce();
    expect(chat.toggleHistory).toHaveBeenCalledOnce();
    expect(chat.toggle).toHaveBeenCalledOnce();
    expect(chat.open).not.toHaveBeenCalled();
  });

  it('opens and forgets a kept conversation', () => {
    press('[data-conversation]');
    press('[data-delete]');

    expect(chat.open).toHaveBeenCalledExactlyOnceWith('a');
    expect(chat.forget).toHaveBeenCalledExactlyOnceWith('b');
  });
});
