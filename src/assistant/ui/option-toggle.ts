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

/** The choices pressed in a question bubble, with the label each one shows. */
export function chosenOptions(bubble: HTMLElement | undefined): { readonly value: string; readonly label: string }[] {
  const pressed = [...(bubble?.querySelectorAll<HTMLElement>('.opt[aria-pressed="true"]') ?? [])];

  return pressed.map((option) => ({ value: option.dataset['value'] ?? '', label: option.dataset['label'] ?? '' }));
}
