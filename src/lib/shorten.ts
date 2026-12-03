/** Cuts a long text at a word boundary, at most `max` characters before the mark, and marks the cut. */
export function shorten(text: string, max: number): string {
  if (text.length <= max) {
    return text;
  }

  const space = text.lastIndexOf(' ', max);
  const cut = space > 0 ? space : max;

  return `${text.slice(0, cut).replace(/[,.;:]$/, '')}…`;
}
