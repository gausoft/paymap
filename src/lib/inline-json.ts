const UNSAFE_IN_SCRIPT = /[<\u2028\u2029]/g;

/**
 * JSON safe to place inside a `<script type="application/json">` element:
 * a `<` in the data can no longer close the element or open a comment.
 */
export function inlineJson(value: unknown): string {
  return JSON.stringify(value).replace(UNSAFE_IN_SCRIPT, (character) => `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}`);
}
