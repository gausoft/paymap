import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

import { Resvg } from '@resvg/resvg-js';

import type { Bounds, LogoImage, Pixels } from './logo-image-types';

/** Side of the square a logo is drawn in to read its pixels. */
export const PROBE = 96;

/** Below this opacity, a pixel is part of the empty border. */
const VISIBLE = 40;

/** From this value on, on its three channels, a pixel is white paper. */
const PAPER = 246;

/** A disc leaves 21.5 % of its square empty: a logo that leaves more does not cover its tile. */
const MOST_EMPTY = 0.23;

/** Share of see-through pixels from which a logo really has cut-outs, not just soft edges. */
const CUT_OUT = 0.01;

/** How deep inside a side its colour is read, past its soft edge. */
const DEPTH = 4;

/** Share of near-white pixels from which a logo is made for a dark ground. */
const PALE = 0.6;

/** Share of dark pixels that is enough to read a logo on a light ground. */
const READABLE = 0.04;

/** Below this lightness, on 255, a pixel stands out from a light ground. */
const DARK = 150;

/** How far from square a logo can be and still cover a square tile. */
const SQUARE = 1.06;

const IMAGE_TYPES: Readonly<Record<string, string>> = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

/** Logos already read this build: the same ones come back on every card. */
const known = new Map<string, LogoImage>();

export function readLogo(file: string): LogoImage {
  const cached = known.get(file);

  if (cached !== undefined) {
    return cached;
  }

  const uri = uriOf(file);
  const pixels = draw(uri);
  const empty = emptyBorder(pixels);
  const bounds = contentBounds(empty, pixels.side);

  if (bounds === null) {
    throw new Error(`Share card: nothing to see in ${file}`);
  }

  const logo: LogoImage = { uri, content: `${bounds.left} ${bounds.top} ${bounds.width} ${bounds.height}`, ground: groundColour(pixels, empty, bounds), pale: isPale(pixels) };

  known.set(file, logo);

  return logo;
}

/** An SVG is drawn first: one that embeds a picture would come out blank inside another SVG. */
export function uriOf(file: string): string {
  const type = IMAGE_TYPES[extname(file).toLowerCase()];

  if (type === undefined) {
    throw new Error(`Share card: unsupported image format ${file}`);
  }

  if (type !== 'image/svg+xml') {
    return `data:${type};base64,${readFileSync(file).toString('base64')}`;
  }

  const drawn = new Resvg(readFileSync(file, 'utf8'), { fitTo: { mode: 'width', value: 512 } }).render().asPng();

  return `data:image/png;base64,${drawn.toString('base64')}`;
}

function draw(uri: string): Pixels {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PROBE}" height="${PROBE}"><image href="${uri}" width="${PROBE}" height="${PROBE}"/></svg>`;

  return { bytes: new Resvg(svg).render().pixels, side: PROBE };
}

/** The empty pixels, transparent or white, that touch the edge of the drawing: a hole inside the logo is not one. */
function emptyBorder(pixels: Pixels): Uint8Array {
  const { side } = pixels;
  const paper = !isSeeThrough(pixels);
  const empty = new Uint8Array(side * side);
  const queue = Array.from({ length: side }, (_, at) => [at, at * side, (side - 1) * side + at, at * side + side - 1]).flat();

  for (let at = queue.pop(); at !== undefined; at = queue.pop()) {
    if (empty[at] === 1 || !isBlank(pixels, at, paper)) continue;

    empty[at] = 1;

    if (at % side > 0) queue.push(at - 1);
    if (at % side < side - 1) queue.push(at + 1);
    if (at >= side) queue.push(at - side);
    if (at < side * (side - 1)) queue.push(at + side);
  }

  return empty;
}

/** White is empty only around a logo laid on white paper: on a transparent ground, it is the logo. */
function isBlank({ bytes }: Pixels, at: number, paper: boolean): boolean {
  const [red = 0, green = 0, blue = 0, alpha = 0] = bytes.subarray(at * 4, at * 4 + 4);

  return alpha < VISIBLE || (paper && Math.min(red, green, blue) >= PAPER);
}

function contentBounds(empty: Uint8Array, side: number): Bounds | null {
  const filled = [...empty.keys()].filter((at) => empty[at] === 0);

  if (filled.length === 0) {
    return null;
  }

  const columns = filled.map((at) => at % side);
  const rows = filled.map((at) => Math.floor(at / side));
  const [left, top] = [Math.min(...columns), Math.min(...rows)];

  return { left, top, width: Math.max(...columns) - left + 1, height: Math.max(...rows) - top + 1 };
}

/** A square, a rounded square or a disc covers its tile, whose corners then take the colour of its side. */
function groundColour(pixels: Pixels, empty: Uint8Array, bounds: Bounds): string | null {
  const { left, top, width, height } = bounds;
  const at = (x: number, y: number): number => (top + y) * pixels.side + left + x;
  const [middleX, middleY] = [Math.floor(width / 2), Math.floor(height / 2)];
  const sides = [at(middleX, 1), at(middleX, height - 2), at(1, middleY), at(width - 2, middleY)];
  const inside = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (__, x) => at(x, y))).flat();
  const blank = inside.filter((index) => empty[index] === 1).length / inside.length;

  if (Math.max(width / height, height / width) > SQUARE || blank > MOST_EMPTY || sides.some((side) => empty[side] === 1)) {
    return null;
  }

  // A cut-out shows the tile behind it: it must stay readable, so the tile stays white.
  if (inside.filter((index) => empty[index] === 0 && (pixels.bytes[index * 4 + 3] ?? 0) < VISIBLE).length > inside.length * CUT_OUT) {
    return '#ffffff';
  }

  const [red, green, blue] = pixels.bytes.subarray(at(DEPTH, middleY) * 4);

  return `rgb(${red}, ${green}, ${blue})`;
}

/** A logo drawn in white on a transparent ground, with nothing dark enough to be read without a dark tile. */
function isPale(pixels: Pixels): boolean {
  const { bytes, side } = pixels;
  const drawn = Array.from({ length: side * side }, (_, at) => bytes.subarray(at * 4, at * 4 + 4)).filter((pixel) => (pixel[3] ?? 0) >= VISIBLE);
  const light = drawn.filter(([red = 0, green = 0, blue = 0, alpha = 0]) => Math.min(red, green, blue) >= PAPER * (alpha / 255) * 0.95);

  const dark = drawn.filter(([red = 0, green = 0, blue = 0, alpha = 0]) => 0.3 * red + 0.59 * green + 0.11 * blue < DARK * (alpha / 255));

  return isSeeThrough(pixels) && light.length > drawn.length * PALE && dark.length < drawn.length * READABLE;
}

/** Whether the corners are transparent. Paper drawn up to them is a ground of its own. */
function isSeeThrough({ bytes, side }: Pixels): boolean {
  return [0, side - 1, side * (side - 1), side * side - 1].every((at) => (bytes[at * 4 + 3] ?? 0) < VISIBLE);
}
