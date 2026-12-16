/**
 * Makes a message field as tall as its text, up to the height its style allows, then scrolls.
 * Written here because `field-sizing: content` is not yet in every browser.
 */
export function fitField(field: HTMLTextAreaElement): void {
  field.style.height = 'auto';
  if (field.value !== '') field.style.height = `${field.scrollHeight}px`;
}
