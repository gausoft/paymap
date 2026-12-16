// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';

import { smallTalk } from '../src/assistant/small-talk';
import { bindOptionSearch } from '../src/assistant/ui/option-search';
import { SENT_AFTER_MS, pickOption, sendSoon } from '../src/assistant/ui/option-toggle';
import { askHtml } from '../src/assistant/ui/render-ask';
import { rememberConversation, resumableId } from '../src/assistant/ui/resume';
import type { AskView, RenderContext } from '../src/assistant/ui/chat-types';
import { assistantStrings } from '../src/i18n/assistant';

const context = { t: assistantStrings('fr'), locale: 'fr' } as unknown as RenderContext;
const names = ['Afrique du Sud', 'Algérie', 'Bénin', 'Botswana', 'Burkina Faso', 'Cameroun', 'Sénégal', 'Togo'];
const options = names.map((name) => ({ value: name, label: name, icon: '' }));

function draw(view: Partial<AskView>): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = askHtml(context, { question: 'country', options, multiple: false, last: false, confirm: 'Valider', skip: '', ...view });

  return root;
}

const visible = (root: HTMLElement): (string | undefined)[] => [...root.querySelectorAll<HTMLElement>('.opt:not([hidden])')].map((option) => option.dataset['label']);

function type(root: HTMLElement, text: string): void {
  const field = root.querySelector<HTMLInputElement>('[data-find]') as HTMLInputElement;
  field.value = text;
  field.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('greetings as people write them', () => {
  it.each(['bonjour comment tu vas ?', 'Bonjour, comment vous allez ?', 'salut tu vas bien', 'bonsoir boss', 'cc cv ?', 'comment tu vas', 'hello how are you doing today'])('%s', (message) => {
    expect(smallTalk(message)?.intent).toBe('greet');
  });

  it.each(['bonjour comment tu vas, je vends au Togo', 'comment ça marche', 'bonjour quels frais au Bénin'])('leaves a request alone: %s', (message) => {
    expect(smallTalk(message)).toBeNull();
  });
});

describe('a question with choices', () => {
  it('shows a few countries, and finds the others by name, without accents', () => {
    const root = draw({});
    bindOptionSearch(root);

    expect(visible(root)).toEqual(names.slice(0, 5));

    type(root, 'sene');
    expect(visible(root)).toEqual(['Sénégal']);

    type(root, 'zzz');
    expect(visible(root)).toEqual([]);
    expect(root.querySelector<HTMLElement>('[data-none]')?.hidden).toBe(false);
  });

  it('takes the first country found on Enter, and nothing on an empty field', () => {
    const root = draw({});
    const clicked = vi.fn();
    bindOptionSearch(root);
    root.addEventListener('click', clicked);

    const enter = (): boolean => root.querySelector('[data-find]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })) ?? true;

    enter();
    expect(clicked).not.toHaveBeenCalled();

    type(root, 'togo');
    enter();
    expect(clicked).toHaveBeenCalledOnce();
  });

  it('takes the country named on Enter, even with a longer name listed first', () => {
    const root = document.createElement('div');
    root.innerHTML = askHtml(context, { question: 'country', options: ['Nigeria', 'Niger'].map((name) => ({ value: name, label: name, icon: '' })), multiple: false, last: false, confirm: '', skip: '' });
    bindOptionSearch(root);

    const taken: (string | undefined)[] = [];
    root.addEventListener('click', (event) => taken.push((event.target as Element).closest<HTMLElement>('.opt')?.dataset['value']));
    const enter = (text: string): void => {
      type(root, text);
      root.querySelector('[data-find]')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    };

    enter('nig');
    expect(taken).toEqual([]);

    enter('niger');
    expect(taken).toEqual(['Niger']);
  });

  it('has no Confirm for one choice, and one kept in reach for several', () => {
    expect(draw({}).querySelector('[data-action="confirm"]')).toBeNull();

    const several = draw({ question: 'methods', multiple: true });
    expect(several.querySelector('.askfoot.stuck [data-action="confirm"]')).not.toBeNull();
    expect(several.querySelector('[data-find]')).toBeNull();
    expect(visible(several)).toHaveLength(names.length);
  });

  it('is answered by one tap, unless several choices are allowed', () => {
    const tap = (multiple: boolean): boolean => {
      const bubble = draw({ multiple, question: multiple ? 'methods' : 'country' });

      return pickOption(bubble.querySelector<HTMLButtonElement>('.opt') as HTMLButtonElement, { question: 'country', bubble, last: false }, String);
    };

    expect([tap(false), tap(true)]).toEqual([true, false]);
  });
});

describe('a conversation after a reload', () => {
  const day = 24 * 60 * 60_000;
  const all = [{ id: 'a', title: 'a', updated: 1_000, turns: [] }];

  it('is reopened for a day, and not once left for a new one', () => {
    rememberConversation('a');
    expect([resumableId(all, 2_000), resumableId(all, 1_000 + day), resumableId([], 2_000)]).toEqual(['a', null, null]);

    rememberConversation(null);
    expect(resumableId(all, 2_000)).toBeNull();
  });
});

describe('a single choice', () => {
  it('is sent once after a moment, for the last one tapped, and not at all once its question is gone', () => {
    vi.useFakeTimers();
    const root = draw({});
    document.body.append(root);

    const [first, second] = [...root.querySelectorAll<HTMLButtonElement>('.opt')] as [HTMLButtonElement, HTMLButtonElement];
    const sent: string[] = [];

    sendSoon(first, () => sent.push('first'));
    vi.advanceTimersByTime(SENT_AFTER_MS / 2);
    sendSoon(second, () => sent.push('second'));
    expect(second.classList.contains('going')).toBe(true);

    vi.advanceTimersByTime(SENT_AFTER_MS);
    expect(sent).toEqual(['second']);

    sendSoon(first, () => sent.push('late'));
    root.remove();
    vi.advanceTimersByTime(SENT_AFTER_MS);
    expect(sent).toEqual(['second']);

    vi.useRealTimers();
  });
});
