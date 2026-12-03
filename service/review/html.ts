/** Markup that is safe to write as it is. */
export class Html {
  constructor(readonly text: string) {}
}

type Part = Html | string | number | boolean | null | undefined | readonly Part[];

/** Builds markup. Every value is escaped unless it is markup itself. */
export function html(strings: TemplateStringsArray, ...parts: readonly Part[]): Html {
  return new Html(strings.reduce((text, string, index) => text + write(parts[index - 1]) + string));
}

/** Markup kept in this repository, never a visitor's text. */
export function trusted(text: string): Html {
  return new Html(text);
}

function write(part: Part): string {
  if (part instanceof Html) return part.text;
  if (Array.isArray(part)) return part.map(write).join('');
  if (part === null || part === undefined || typeof part === 'boolean') return '';

  return String(part).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}
