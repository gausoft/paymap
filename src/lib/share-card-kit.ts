import { join } from 'node:path';

import { readLogo } from './logo-image';
import { drawFlag, drawLogo } from './share-card-picture';
import type { SatoriElement } from './share-card-types';

/** The site's palette (src/styles/site.css), as the image draws it. */
export const COLORS = {
  sand: '#f6f1e7',
  sandDeep: '#efe8da',
  surface: '#fffcf6',
  white: '#ffffff',
  ink: '#14110f',
  ink2: '#5e574c',
  lagoon: '#0e6b66',
  lagoonDeep: '#0a3b39',
  lagoon50: '#e2eeeb',
  saffron: '#f2b33d',
  onDark: '#f6f1e7',
};

/** Soft shadow of a raised surface: no outline, as everywhere on the site. Kept small: a wide blur costs more to draw than the rest of the card. */
export const SHADOW = '0 6px 14px rgba(20, 17, 15, 0.08)';

export function box(style: Record<string, string | number>, children: SatoriElement | string | Array<SatoriElement | string>): SatoriElement {
  return { type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children } };
}

/**
 * An image read from disk and embedded, so the render never touches the network. It is
 * reduced once to the size it is drawn at: decoding a full-size logo on every card is what
 * would make a build slow.
 */
export function picture(file: string, width: number, height: number, style: Record<string, string | number> = {}): SatoriElement {
  return { type: 'img', props: { src: drawLogo(file, width, height), width, height, style: { objectFit: 'contain', ...style } } };
}

/** The round flag of a country. */
export function flag(root: string, code: string, size: number, style: Record<string, string | number> = {}): SatoriElement {
  return { type: 'img', props: { src: drawFlag(flagPath(root, code), size), width: size, height: size, style } };
}

/** The colour of a tile its logo covers from side to side, `null` when the logo needs a margin. */
export function groundOf(file: string): string | null {
  return readLogo(file).ground;
}

/** The tile behind a logo that needs a margin: dark when the logo is drawn in white. */
export function tileBehind(file: string, usual: string): string {
  return readLogo(file).pale ? COLORS.lagoonDeep : usual;
}

/** Where the images of a card are read from: the site's `public/` folder and the round flags. */
export function sitePath(root: string, path: string): string {
  return join(root, 'public', path);
}

export function flagPath(root: string, code: string): string {
  return join(root, 'assets', 'flags', `${code.toLowerCase()}.svg`);
}

/** The Paymap logo of the site header (`Logo.astro`), every measure scaled by `scale`. */
export function paymapLogo(scale: number): SatoriElement {
  const px = (value: number): number => Math.round(value * scale * 10) / 10;

  return box({ alignItems: 'center' }, [
    box({ position: 'relative', width: px(34), height: px(34), borderRadius: px(8), background: COLORS.lagoon }, [
      box({ position: 'absolute', right: px(6), top: px(7), width: px(8), height: px(8), borderRadius: px(8), background: COLORS.saffron }, []),
    ]),
    box({ marginLeft: px(12), fontFamily: 'Newsreader', fontSize: px(24), fontWeight: 500, letterSpacing: px(-0.24), color: COLORS.ink }, ['Pay', box({ color: COLORS.lagoon }, 'map')]),
  ]);
}
