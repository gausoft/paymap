import { Resvg } from '@resvg/resvg-js';

import { PROBE, readLogo, uriOf } from './logo-image';
import type { LogoImage } from './logo-image-types';

/** Resolution of a prepared image relative to its size on the card, so it stays sharp on dense screens. */
const SCALE = 2;

/** Images already prepared this build: the same flags and logos come back on every card. */
const prepared = new Map<string, string>();

/** A logo without its empty border, drawn once at the size it takes on the card. */
export function drawLogo(file: string, width: number, height: number): string {
  return draw(file, width, height, () => readLogo(file));
}

/** A round flag as it is: it already fills its square. */
export function drawFlag(file: string, size: number): string {
  return draw(file, size, size, () => ({ uri: uriOf(file), content: `0 0 ${PROBE} ${PROBE}` }));
}

function draw(file: string, width: number, height: number, read: () => Pick<LogoImage, 'uri' | 'content'>): string {
  const key = `${file}:${width}x${height}`;
  const cached = prepared.get(key);

  if (cached !== undefined) {
    return cached;
  }

  const { uri, content } = read();
  const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * SCALE}" height="${height * SCALE}" viewBox="${content}"><image href="${uri}" width="${PROBE}" height="${PROBE}"/></svg>`;
  const png = `data:image/png;base64,${Buffer.from(new Resvg(frame).render().asPng()).toString('base64')}`;

  prepared.set(key, png);

  return png;
}
