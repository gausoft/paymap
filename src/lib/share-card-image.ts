import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, extname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import type { SatoriElement, SatoriFonts, SatoriInput, ShareCard } from './share-card-types';
import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from './share-cards';

const COLORS = { sand: '#f6f1e7', ink: '#14110f', ink2: '#5e574c', lagoon: '#0e6b66', lagoonDeep: '#0a3b39', saffron: '#f2b33d', onDark: '#f6f1e7', surface: '#fffcf6', line: '#e2d9c8' };

const IMAGE_TYPES: Readonly<Record<string, string>> = { '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };

/** Resolves font files from their installed package, wherever the build runs. */
const resolvePackage = createRequire(import.meta.url);

let fonts: SatoriFonts | undefined;

/** Renders a preview image as PNG. `publicRoot` is the folder the site's logos are read from. */
export async function renderShareCard(card: ShareCard, publicRoot: string): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(layout(card, publicRoot) as unknown as SatoriInput, { width: SHARE_CARD_WIDTH, height: SHARE_CARD_HEIGHT, fonts: loadFonts() });

  return new Uint8Array(new Resvg(svg, { fitTo: { mode: 'width', value: SHARE_CARD_WIDTH } }).render().asPng());
}

function layout(card: ShareCard, publicRoot: string): SatoriElement {
  return box({ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: COLORS.sand, fontFamily: 'Hanken Grotesk' }, [
    box({ display: 'flex', flexDirection: 'column', flexGrow: 1, padding: '64px 72px 0' }, [
      brand(),
      box({ display: 'flex', alignItems: 'center', marginTop: 'auto', marginBottom: 'auto' }, [
        ...(card.logo === undefined ? [] : [logo(card.logo, publicRoot)]),
        box({ display: 'flex', flexDirection: 'column', flexShrink: 1 }, [
          box({ fontSize: 26, fontWeight: 600, color: COLORS.lagoon, letterSpacing: 1, textTransform: 'uppercase' }, card.eyebrow),
          box({ marginTop: 14, fontFamily: 'Newsreader', fontSize: card.title.length > 40 ? 64 : 84, fontWeight: 500, lineHeight: 1.08, color: COLORS.ink, letterSpacing: -1 }, card.title),
          box({ marginTop: 22, fontSize: 30, lineHeight: 1.35, color: COLORS.ink2 }, card.detail),
        ]),
      ]),
    ]),
    box({ display: 'flex', height: 22, background: COLORS.lagoonDeep }, [box({ width: 220, height: 22, background: COLORS.saffron }, [])]),
  ]);
}

function brand(): SatoriElement {
  return box({ display: 'flex', alignItems: 'center' }, [
    box({ display: 'flex', position: 'relative', width: 52, height: 52, borderRadius: 15, background: COLORS.lagoon }, [
      box({ position: 'absolute', right: 9, top: 11, width: 13, height: 13, borderRadius: 13, background: COLORS.saffron }, []),
    ]),
    box({ display: 'flex', marginLeft: 18, fontFamily: 'Newsreader', fontSize: 40, fontWeight: 500, color: COLORS.ink }, ['Pay', box({ color: COLORS.lagoon }, 'map')]),
  ]);
}

/** The subject's logo in a white tile, as on the site's sheets. */
function logo(path: string, publicRoot: string): SatoriElement {
  const type = IMAGE_TYPES[extname(path).toLowerCase()];

  if (type === undefined) {
    throw new Error(`Share card: unsupported logo format ${path}`);
  }

  const image: SatoriElement[] = [{ type: 'img', props: { src: `data:${type};base64,${readFileSync(join(publicRoot, path)).toString('base64')}`, width: 150, height: 150, style: { objectFit: 'contain' } } }];

  return box({ display: 'flex', flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 196, height: 196, marginRight: 52, borderRadius: 40, background: COLORS.surface, border: `2px solid ${COLORS.line}` }, image);
}

function box(style: Record<string, string | number>, children: SatoriElement | string | Array<SatoriElement | string>): SatoriElement {
  return { type: 'div', props: { style: { display: 'flex', ...style }, children } };
}

/** The site's own typefaces, read once per build from their packages. */
function loadFonts(): SatoriFonts {
  fonts ??= [
    font('newsreader', 'Newsreader', 500),
    font('hanken-grotesk', 'Hanken Grotesk', 400),
    font('hanken-grotesk', 'Hanken Grotesk', 600),
  ];

  return fonts;
}

function font(pkg: string, name: string, weight: 400 | 500 | 600): SatoriFonts[number] {
  const root = dirname(resolvePackage.resolve(`@fontsource/${pkg}/package.json`));
  const file = join(root, 'files', `${pkg}-latin-${weight}-normal.woff`);

  return { name, data: readFileSync(file), weight, style: 'normal' };
}
