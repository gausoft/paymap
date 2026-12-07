import type { JsonValue } from './json-types';

/** Columns a list or small object may use to stay on one line. */
export const LINE_WIDTH = 100;

const INDENT = 2;

/**
 * The canonical text of a data file: standard JSON with two-space indentation, except that a list or object holding
 * only plain values (`["BJ", "CI"]`, `{"kind": "card"}`) stays on one line when it fits.
 * A list of plain values too long for one line is wrapped, several per line.
 * Key order and array order are kept as written, so the content never changes.
 */
export function formatJson(value: JsonValue, width: number = LINE_WIDTH): string {
  return `${render(value, 0, 0, width)}\n`;
}

/** `used` counts the columns the line already holds before the value: indent, key and the comma that follows. */
function render(value: JsonValue, depth: number, used: number, width: number): string {
  if (Array.isArray(value) && value.length > 0) {
    return holdsOnlyPlainValues(value) && used + renderFlat(value).length <= width ? renderFlat(value) : renderArray(value, depth, width);
  }

  if (isObject(value) && Object.keys(value).length > 0) {
    return holdsOnlyPlainValues(Object.values(value)) && used + renderFlat(value).length <= width ? renderFlat(value) : renderObject(value, depth, width);
  }

  return renderFlat(value);
}

function renderArray(items: JsonValue[], depth: number, width: number): string {
  const inner = pad(depth + 1);

  if (holdsOnlyPlainValues(items)) {
    return `[\n${wrapPlainValues(items, inner, width).join(',\n')}\n${pad(depth)}]`;
  }

  const lines = items.map((item, i) => `${inner}${render(item, depth + 1, inner.length + commaWidth(i, items.length), width)}`);

  return `[\n${lines.join(',\n')}\n${pad(depth)}]`;
}

/** The plain values of a list, as many per line as fit in the width. */
function wrapPlainValues(items: JsonValue[], inner: string, width: number): string[] {
  const lines: string[] = [];
  let line: string[] = [];

  items.forEach((item, i) => {
    const flat = renderFlat(item);
    const length = inner.length + [...line, flat].join(', ').length + commaWidth(i, items.length);

    if (line.length > 0 && length > width) {
      lines.push(`${inner}${line.join(', ')}`);
      line = [];
    }

    line.push(flat);
  });

  lines.push(`${inner}${line.join(', ')}`);

  return lines;
}

function renderObject(entries: { [key: string]: JsonValue }, depth: number, width: number): string {
  const inner = pad(depth + 1);
  const keys = Object.keys(entries);
  const lines = keys.map((key, i) => {
    const prefix = `${inner}${JSON.stringify(key)}: `;

    return `${prefix}${render(entries[key] as JsonValue, depth + 1, prefix.length + commaWidth(i, keys.length), width)}`;
  });

  return `{\n${lines.join(',\n')}\n${pad(depth)}}`;
}

function renderFlat(value: JsonValue): string {
  if (Array.isArray(value)) {
    return `[${value.map(renderFlat).join(', ')}]`;
  }

  if (isObject(value)) {
    return `{${Object.entries(value).map(([key, item]) => `${JSON.stringify(key)}: ${renderFlat(item)}`).join(', ')}}`;
  }

  return JSON.stringify(value);
}

function holdsOnlyPlainValues(values: JsonValue[]): boolean {
  return values.every((value) => typeof value !== 'object' || value === null);
}

function isObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function commaWidth(index: number, count: number): number {
  return index < count - 1 ? 1 : 0;
}

function pad(depth: number): string {
  return ' '.repeat(depth * INDENT);
}
