import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { box, COLORS, paymapLogo, picture, sitePath } from './share-card-kit';
import { providerLayout } from './share-card-provider';
import type { SatoriElement, SatoriFonts, SatoriInput, ShareCard } from './share-card-types';
import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH } from './share-cards';

/** Resolves font files from their installed package, wherever the build runs. */
const resolvePackage = createRequire(import.meta.url);

let fonts: SatoriFonts | undefined;

/** Renders a preview image as PNG. `root` is the repository root: logos are read from its `public/`, flags from its `assets/flags/`. */
export async function renderShareCard(card: ShareCard, root: string): Promise<Uint8Array<ArrayBuffer>> {
  const svg = await satori(layout(card, root) as unknown as SatoriInput, { width: SHARE_CARD_WIDTH, height: SHARE_CARD_HEIGHT, fonts: loadFonts() });

  return new Uint8Array(new Resvg(svg, { fitTo: { mode: 'width', value: SHARE_CARD_WIDTH } }).render().asPng());
}

function layout(card: ShareCard, root: string): SatoriElement {
  return card.profile === undefined ? pageLayout(card, root) : providerLayout(card, card.profile, root);
}

/** Lists and other pages: a label, a large title and a line of detail. */
function pageLayout(card: ShareCard, root: string): SatoriElement {
  return box({ width: '100%', height: '100%', flexDirection: 'column', background: COLORS.sand, fontFamily: 'Hanken Grotesk' }, [
    box({ flexDirection: 'column', flexGrow: 1, padding: '64px 72px 0' }, [
      paymapLogo(1.5),
      box({ alignItems: 'center', marginTop: 'auto', marginBottom: 'auto' }, [
        ...(card.logo === undefined ? [] : [logoTile(card.logo, root)]),
        box({ flexDirection: 'column', flexShrink: 1 }, [
          box({ fontSize: 26, fontWeight: 600, color: COLORS.lagoon, letterSpacing: 1, textTransform: 'uppercase' }, card.eyebrow),
          box({ marginTop: 14, fontFamily: 'Newsreader', fontSize: card.title.length > 40 ? 64 : 84, fontWeight: 500, lineHeight: 1.08, color: COLORS.ink, letterSpacing: -1 }, card.title),
          box({ marginTop: 22, fontSize: 30, lineHeight: 1.35, color: COLORS.ink2 }, card.detail),
        ]),
      ]),
    ]),
    box({ height: 22, background: COLORS.lagoonDeep }, [box({ width: 220, height: 22, background: COLORS.saffron }, [])]),
  ]);
}

function logoTile(logo: string, root: string): SatoriElement {
  return box({ flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: 196, height: 196, marginRight: 52, borderRadius: 40, background: COLORS.surface, border: `2px solid ${COLORS.sandDeep}` }, [picture(sitePath(root, logo), 150, 150)]);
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
  const dir = dirname(resolvePackage.resolve(`@fontsource/${pkg}/package.json`));

  return { name, data: readFileSync(join(dir, 'files', `${pkg}-latin-${weight}-normal.woff`)), weight, style: 'normal' };
}
