/**
 * Soft light that follows the pointer over the featured card: the card and each chip get the
 * pointer position in their own box, the CSS draws the glow from it. Mouse and pen only, once per
 * frame, and not at all when the visitor asks for less motion.
 */
export function spotlight(card: HTMLElement): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let pending: PointerEvent | undefined;

  card.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;

    if (pending === undefined) {
      requestAnimationFrame(() => {
        place(card, pending);
        pending = undefined;
      });
    }

    pending = event;
  });
}

/** Every box is read before any position is written, so the page lays out once. */
function place(card: HTMLElement, event: PointerEvent | undefined): void {
  if (event === undefined) return;

  const elements = [card, ...card.querySelectorAll<HTMLElement>('.hero-point')];
  const boxes = elements.map((element) => element.getBoundingClientRect());

  elements.forEach((element, index) => {
    const box = boxes[index] as DOMRect;

    element.style.setProperty('--mx', `${event.clientX - box.left}px`);
    element.style.setProperty('--my', `${event.clientY - box.top}px`);
  });
}
