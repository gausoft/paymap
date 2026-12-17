import { need } from '../../contribute/dom';
import type { ChatActions } from './chat-types';
import { fitField } from './field-size';
import { bindOptionSearch } from './option-search';

/** Wires the page to the chat: both inputs, Enter to send, and every button by its data attribute. */
export function bindChat(root: HTMLElement, actions: ChatActions): void {
  for (const form of root.querySelectorAll<HTMLFormElement>('form[data-compose]')) {
    const field = need<HTMLTextAreaElement>(form, 'textarea');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (actions.isBusy()) return;
      actions.send(field.value);
      field.value = '';
      fitField(field);
    });
    field.addEventListener('input', () => fitField(field));
    field.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        form.requestSubmit();
      }
    });
  }

  bindOptionSearch(root);
  root.addEventListener('click', (event) => onClick(event, actions));
}

function onClick(event: MouseEvent, actions: ChatActions): void {
  const target = event.target instanceof Element ? event.target : null;
  const suggestion = target?.closest<HTMLElement>('[data-suggest]')?.dataset['suggest'];
  const option = target?.closest<HTMLButtonElement>('.opt');
  const removed = target?.closest<HTMLElement>('[data-delete]')?.dataset['delete'];
  const opened = target?.closest<HTMLElement>('[data-conversation]')?.dataset['conversation'];
  const action = target?.closest<HTMLElement>('[data-action]')?.dataset['action'];

  if (actions.isBusy()) return;

  if (suggestion !== undefined) actions.send(suggestion);
  else if (option !== null && option !== undefined) actions.toggle(option);
  else if (removed !== undefined) actions.forget(removed);
  else if (opened !== undefined) actions.open(opened);
  else if (action === 'confirm') actions.confirm();
  else if (action === 'skip') actions.skip();
  else if (action === 'reset') actions.reset();
  else if (action === 'history') actions.toggleHistory();
  else if (action === 'others' || action === 'others-back') actions.listOthers(action === 'others');
}
