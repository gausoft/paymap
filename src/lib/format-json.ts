import type { JsonValue } from './json-types';

/** Columns a line may use before an object or array is spread over several lines. */
export const LINE_WIDTH = 140;

/** A key and its value this short, written flat, may share a line with the other short entries of the same object. */
const PACK_LIMIT = 64;

const INDENT = 2;

/**
 * The canonical text of a data file: every object or array that fits on one line stays on one line,
 * the others get one entry per line. Key order and array order are kept as written, so the content never changes.
 */
export function formatJson(value: JsonValue, width: number = LINE_WIDTH): string {
  return `${render(value, 0, 0, width)}\n`;
}

/** `used` counts the columns the line already holds before the value: indent, key and the comma that follows. */
function render(value: JsonValue, depth: number, used: number, width: number): string {
  const flat = renderFlat(value);

  if (depth > 0 && used + flat.length <= width) {
    return flat;
  }

  if (Array.isArray(value) && value.length > 0) {
    return renderArray(value, depth, width);
  }

  if (isObject(value) && Object.keys(value).length > 0) {
    return renderObject(value, depth, width);
  }

  return flat;
}

function renderArray(items: JsonValue[], depth: number, width: number): string {
  const inner = pad(depth + 1);
  const lines = items.map((item, i) => `${inner}${render(item, depth + 1, inner.length + commaWidth(i, items.length), width)}`);

  return `[\n${lines.join(',\n')}\n${pad(depth)}]`;
}

function renderObject(entries: { [key: string]: JsonValue }, depth: number, width: number): string {
  const inner = pad(depth + 1);
  const keys = Object.keys(entries);
  const lines: string[] = [];
  let packed: string[] = [];

  const flush = (): void => {
    if (packed.length > 0) {
      lines.push(`${inner}${packed.join(', ')}`);
      packed = [];
    }
  };

  keys.forEach((key, i) => {
    const prefix = `${JSON.stringify(key)}: `;
    const flat = `${prefix}${renderFlat(entries[key] as JsonValue)}`;
    const comma = commaWidth(i, keys.length);

    if (flat.length <= PACK_LIMIT) {
      const room = inner.length + [...packed, flat].join(', ').length + comma;

      if (room > width) {
        flush();
      }

      packed.push(flat);

      return;
    }

    flush();
    lines.push(`${inner}${prefix}${render(entries[key] as JsonValue, depth + 1, inner.length + prefix.length + comma, width)}`);
  });
  flush();

  return `{\n${lines.join(",\n")}\n${pad(depth)}}`;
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

function isObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function commaWidth(index: number, count: number): number {
  return index < count - 1 ? 1 : 0;
}

function pad(depth: number): string {
  return ' '.repeat(depth * INDENT);
}
