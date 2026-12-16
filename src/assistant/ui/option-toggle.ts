import type { Pending } from './chat-types';

/**
 * Presses or releases a choice. One choice replaces the other unless several are allowed; the
 * confirm button is off with nothing chosen and, for several, counts what is chosen.
 */
export function toggleOption(option: HTMLButtonElement, confirm: HTMLButtonElement | null, countLabel: ((count: number) => string) | null): void {
  const group = option.closest<HTMLElement>('.opts');
  const multiple = group?.dataset['multiple'] === 'true';
  const pressed = option.getAttribute('aria-pressed') !== 'true';

  if (!multiple) group?.querySelectorAll('.opt').forEach((other) => other.setAttribute('aria-pressed', 'false'));
  option.setAttribute('aria-pressed', String(pressed || !multiple));

  const chosen = group?.querySelectorAll('.opt[aria-pressed="true"]').length ?? 0;
  const label = confirm?.firstChild ?? null;

  if (confirm === null) return;

  confirm.disabled = chosen === 0;
  if (multiple && countLabel !== null && label !== null) label.textContent = `${countLabel(chosen)} `;
}

/** How long a single choice shows before it is sent: long enough to take back a wrong tap. */
export const SENT_AFTER_MS = 1000;

const sending = new WeakMap<Element, ReturnType<typeof setTimeout>>();

/**
 * Sends a single choice for the visitor after a moment, the choice filling up meanwhile. Another
 * tap starts over; a question closed in the meantime sends nothing.
 */
export function sendSoon(option: HTMLButtonElement, send: () => void): void {
  const group = option.closest('.opts');
  if (group === null) return;

  clearTimeout(sending.get(group));
  group.querySelectorAll('.opt.going').forEach((other) => other.classList.remove('going'));
  // Read once, so that pressing the same choice again restarts its animation.
  void option.offsetWidth;
  option.classList.add('going');

  sending.set(
    group,
    setTimeout(() => {
      option.classList.remove('going');
      if (option.isConnected) send();
    }, SENT_AFTER_MS),
  );
}

/** Presses a choice of the question waiting. True when that answers it: one choice needs no Confirm. */
export function pickOption(option: HTMLButtonElement, pending: Pending | null, countLabel: (count: number) => string): boolean {
  toggleOption(option, pending?.bubble.querySelector('[data-action="confirm"]') ?? null, pending?.last === true ? null : countLabel);

  return pending?.bubble.contains(option) === true && option.closest<HTMLElement>('.opts')?.dataset['multiple'] !== 'true';
}

/** The choices pressed in a question bubble, with the label each one shows. */
export function chosenOptions(bubble: HTMLElement | undefined): { readonly value: string; readonly label: string }[] {
  const pressed = [...(bubble?.querySelectorAll<HTMLElement>('.opt[aria-pressed="true"]') ?? [])];

  return pressed.map((option) => ({ value: option.dataset['value'] ?? '', label: option.dataset['label'] ?? '' }));
}
