/** Choices shown before the visitor searches: a long list is searched, not scrolled. */
export const SHOWN_CHOICES = 5;

/** Wires the search field of a question: typing narrows its choices, Enter takes the one that is named. */
export function bindOptionSearch(root: HTMLElement): void {
  root.addEventListener('input', (event) => {
    const field = fieldOf(event);
    if (field !== null) narrow(field);
  });

  root.addEventListener('keydown', (event) => {
    const field = fieldOf(event);
    if (field === null || event.isComposing) return;

    // Escape in a filled field clears it: it does not close the panel.
    if (event.key === 'Escape' && field.value !== '') event.stopPropagation();
    if (event.key !== 'Enter') return;

    event.preventDefault();
    named(field)?.click();
  });
}

/** `Niger` is Niger even with Nigeria listed first; with several matches and no exact name, nothing. */
function named(field: HTMLInputElement): HTMLElement | undefined {
  const query = plain(field.value);
  if (query === '') return undefined;

  const found = [...(field.parentElement?.querySelectorAll<HTMLElement>('.opt:not([hidden])') ?? [])];

  return found.find((option) => plain(option.dataset['label'] ?? '') === query) ?? (found.length === 1 ? found[0] : undefined);
}

function fieldOf(event: Event): HTMLInputElement | null {
  return event.target instanceof HTMLInputElement && event.target.matches('[data-find]') ? event.target : null;
}

function narrow(field: HTMLInputElement): void {
  const query = plain(field.value);
  const block = field.parentElement;
  let shown = 0;

  for (const option of block?.querySelectorAll<HTMLElement>('.opt') ?? []) {
    const fits = shown < SHOWN_CHOICES && plain(option.dataset['label'] ?? '').includes(query);

    option.hidden = !fits;
    if (fits) shown += 1;
  }

  const none = block?.querySelector<HTMLElement>('[data-none]');
  if (none) none.hidden = shown > 0;
}

function plain(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}
