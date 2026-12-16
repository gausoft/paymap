// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HumanGate } from '../src/assistant/ui/human-gate';
import { dropSession } from '../src/assistant/ui/session-memory';
import type { Turnstile, TurnstileOptions } from '../src/contribute/turnstile-types';

const MARKUP = `
  <div data-gate="key" hidden>
    <div data-gate-check></div>
    <p data-gate-failed hidden></p>
    <button data-gate-skip hidden></button>
    <button data-gate-retry hidden></button>
  </div>
  <section data-home></section>`;

describe('the step before the chat', () => {
  let tick: (token: string) => void;
  let gate: HumanGate;
  const element = (selector: string): HTMLElement => document.querySelector<HTMLElement>(selector) as HTMLElement;
  const answer = (status: number, body: unknown): void => void vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })));

  beforeEach(() => {
    dropSession();
    document.body.innerHTML = MARKUP;
    window.turnstile = {
      render: (_: HTMLElement, options: TurnstileOptions) => {
        tick = options.callback;

        return 'widget';
      },
      reset: vi.fn(),
    } as unknown as Turnstile;
    gate = new HumanGate(element('[data-gate]'), 'fr');
  });

  afterEach(() => vi.unstubAllGlobals());

  it('covers the chat until the visitor passes, then does not come back', async () => {
    answer(200, { session: 's1' });
    const session = gate.session();

    expect([element('[data-gate]').hidden, element('[data-home]').inert]).toEqual([false, true]);

    await vi.waitFor(() => expect(tick).toBeTypeOf('function'));
    tick('proof');

    expect(await session).toBe('s1');
    expect([element('[data-gate]').hidden, element('[data-home]').inert]).toEqual([true, false]);
    expect(await gate.session()).toBe('s1');
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('offers to try again or to go on without when the check is refused', async () => {
    answer(401, {});
    const session = gate.session();

    await vi.waitFor(() => expect(tick).toBeTypeOf('function'));
    tick('proof');
    await vi.waitFor(() => expect(element('[data-gate-retry]').hidden).toBe(false));
    element('[data-gate-skip]').click();

    expect(await session).toBe('');
    expect(element('[data-gate]').hidden).toBe(true);
    expect(await gate.session()).toBe('');
  });
});
