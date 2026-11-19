/**
 * Lets the visitor dismiss an open tooltip with Escape without moving the pointer or the
 * focus. The next pointer move or focus change brings tooltips back.
 */
export function bindTooltipDismiss(): void {
  const root = document.documentElement;

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') root.dataset['tipsHidden'] = 'true';
  });

  const restore = (): void => {
    if (root.dataset['tipsHidden'] !== undefined) delete root.dataset['tipsHidden'];
  };

  document.addEventListener('pointermove', restore, { passive: true });
  document.addEventListener('focusin', restore);
}
