import { FAMILY_LOOK } from './family-look';
import { box, COLORS, flag, groundOf, paymapLogo, picture, SHADOW, sitePath, tileBehind } from './share-card-kit';
import type { ProfileLogo, ProviderProfile, SatoriElement, ShareCard } from './share-card-types';

const PAGE_PADDING = 52;
const CONTENT_WIDTH = 1200 - 2 * PAGE_PADDING;
const PANEL_GAP = 24;
const PANEL_PADDING = 32;
const FLAG = 56;
const FLAG_GAP = 10;
const LOGO = 200;
/** Side of a logo drawn on a transparent ground, which needs a little air. */
const LOGO_FLOATING = 172;
const TILE = 72;
const TILE_WIDE = 128;
const SITE = 'paymap.africa';

/** The preview of a provider sheet: who it is, what it does, where, and with which payment networks. */
export function providerLayout(card: ShareCard, profile: ProviderProfile, root: string): SatoriElement {
  const panels = [...(profile.countries.codes.length === 0 ? [] : ['countries']), ...(profile.methods.logos.length === 0 ? [] : ['methods'])];
  const width = panels.length === 2 ? (CONTENT_WIDTH - PANEL_GAP) / 2 : CONTENT_WIDTH;

  return box({ width: '100%', height: '100%', flexDirection: 'column', justifyContent: 'space-between', padding: PAGE_PADDING, background: COLORS.sand, fontFamily: 'Hanken Grotesk' }, [
    panels.length === 0 ? box({ flexGrow: 1, alignItems: 'center' }, [header(card, profile, root)]) : header(card, profile, root),
    box({}, panels.map((panel, index) => (panel === 'countries' ? countriesPanel(profile, width, root, index) : methodsPanel(profile, width, root, index)))),
    footer(),
  ]);
}

function header(card: ShareCard, profile: ProviderProfile, root: string): SatoriElement {
  return box({ alignItems: 'center' }, [
    logoTile(card, profile, root),
    box({ flexDirection: 'column', flexShrink: 1, marginLeft: 44 }, [
      box({}, profile.families.map((family) => familyChip(family.family, family.label))),
      box({ marginTop: 14, fontFamily: 'Newsreader', fontSize: titleSize(card.title), fontWeight: 500, lineHeight: 1.05, letterSpacing: -1.5, color: COLORS.ink, lineClamp: 3 }, card.title),
      box({ marginTop: 16 }, profile.abilities.map(abilityPill)),
    ]),
  ]);
}

/** Shrinks a long name so it stays on one or two lines beside the logo. */
function titleSize(title: string): number {
  return title.length <= 12 ? 100 : title.length <= 17 ? 84 : title.length <= 22 ? 68 : 54;
}

/** The logo fills its frame; only one drawn on a transparent ground keeps a thin margin. */
function logoTile(card: ShareCard, profile: ProviderProfile, root: string): SatoriElement {
  const ground = card.logo === undefined ? null : groundOf(sitePath(root, card.logo));
  const side = ground === null ? LOGO_FLOATING : LOGO;
  const inner = card.logo === undefined
    ? box({ fontFamily: 'Newsreader', fontSize: 110, fontWeight: 500, color: COLORS.lagoon }, profile.initial)
    : picture(sitePath(root, card.logo), side, side);

  return box({ flexShrink: 0, alignItems: 'center', justifyContent: 'center', width: LOGO, height: LOGO, borderRadius: 48, background: ground ?? (card.logo === undefined ? COLORS.white : tileBehind(sitePath(root, card.logo), COLORS.white)), boxShadow: SHADOW, overflow: 'hidden' }, [inner]);
}

/** A family in its own colours from the catalogue, drawn as on the site. */
function familyChip(family: ProviderProfile['families'][number]['family'], label: string): SatoriElement {
  const look = FAMILY_LOOK[family];
  const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 18" fill="none" stroke="${look.foreground}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${look.icon}</svg>`;
  const image: SatoriElement = { type: 'img', props: { src: `data:image/svg+xml;base64,${Buffer.from(icon).toString('base64')}`, width: 28, height: 28 } };

  return box({ alignItems: 'center', height: 48, padding: '0 22px 0 16px', marginRight: 12, borderRadius: 24, background: look.background, color: look.foreground, fontSize: 28, fontWeight: 600 }, [image, box({ marginLeft: 10 }, label)]);
}

function abilityPill(label: string): SatoriElement {
  const check = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>';
  const image: SatoriElement = { type: 'img', props: { src: `data:image/svg+xml;base64,${Buffer.from(check).toString('base64')}`, width: 20, height: 20 } };
  const disc = box({ alignItems: 'center', justifyContent: 'center', width: 32, height: 32, borderRadius: 16, background: COLORS.lagoon }, [image]);

  return box({ alignItems: 'center', height: 52, padding: '0 26px 0 10px', marginRight: 14, borderRadius: 26, background: COLORS.lagoon50, color: COLORS.lagoonDeep, fontSize: 30, fontWeight: 600 }, [disc, box({ marginLeft: 12 }, label)]);
}

function panel(width: number, index: number, children: SatoriElement[]): SatoriElement {
  return box({ flexDirection: 'column', justifyContent: 'center', width, height: 180, padding: PANEL_PADDING, marginLeft: index === 0 ? 0 : PANEL_GAP, borderRadius: 40, background: COLORS.surface, boxShadow: SHADOW }, children);
}

function caption(text: string, detail?: string): SatoriElement {
  const line: Array<SatoriElement | string> = [text, ...(detail === undefined ? [] : [box({ marginLeft: 16, fontWeight: 400, color: COLORS.ink2 }, detail)])];

  return box({ marginTop: 18, fontSize: 34, fontWeight: 600, color: COLORS.ink }, line);
}

function countriesPanel(profile: ProviderProfile, width: number, root: string, index: number): SatoriElement {
  const { codes, label } = profile.countries;

  if (codes.length === 1) {
    return panel(width, index, [box({ alignItems: 'center' }, [flag(root, codes[0]!, 80), box({ marginLeft: 26, fontSize: 44, fontWeight: 600, color: COLORS.ink }, label)])]);
  }

  const slots = Math.floor((width - 2 * PANEL_PADDING + FLAG_GAP) / (FLAG + FLAG_GAP));
  const shown = codes.length > slots ? codes.slice(0, slots - 1) : codes;
  const extra = codes.length - shown.length;
  const flags = shown.map((code) => flag(root, code, FLAG, { marginRight: FLAG_GAP }));

  return panel(width, index, [box({ alignItems: 'center', flexShrink: 0, height: TILE }, [...flags, ...(extra > 0 ? [more(extra, FLAG)] : [])]), caption(label, names(profile, width))]);
}

/** On a panel with the whole line to itself, the few countries are named after the count. */
function names(profile: ProviderProfile, width: number): string | undefined {
  const list = profile.countries.names.join(', ');

  return width === CONTENT_WIDTH && profile.countries.names.length > 1 && list.length <= 64 ? list : undefined;
}

function methodsPanel(profile: ProviderProfile, width: number, root: string, index: number): SatoriElement {
  const { logos, total, label } = profile.methods;
  const inner = width - 2 * PANEL_PADDING;
  const shown = fitLogos(logos, total, inner);
  const extra = total - shown.length;

  return panel(width, index, [box({}, [...shown.map((logo) => methodTile(logo, root)), ...(extra > 0 ? [more(extra, TILE)] : [])]), caption(label)]);
}

/** The most widespread logos that fit one line, leaving room for the "+N" tile when some are left out. */
function fitLogos(logos: ProfileLogo[], total: number, inner: number): ProfileLogo[] {
  const shown: ProfileLogo[] = [];
  let used = 0;

  for (const logo of logos) {
    const needed = tileWidth(logo) + FLAG_GAP;
    const reserve = shown.length + 1 < total ? TILE + FLAG_GAP : 0;

    if (used + needed + reserve > inner + FLAG_GAP) {
      break;
    }

    shown.push(logo);
    used += needed;
  }

  return shown;
}

function tileWidth(logo: ProfileLogo): number {
  return logo.wide ? TILE_WIDE : TILE;
}

function methodTile(logo: ProfileLogo, root: string): SatoriElement {
  const width = tileWidth(logo);
  const file = sitePath(root, logo.src);
  const ground = logo.wide ? null : groundOf(file);
  const image = ground === null ? picture(file, width - 14, TILE - 14) : picture(file, TILE, TILE);

  return box({ alignItems: 'center', justifyContent: 'center', flexShrink: 0, width, height: TILE, marginRight: FLAG_GAP, borderRadius: 20, background: ground ?? tileBehind(file, COLORS.sand), overflow: 'hidden' }, [image]);
}

/** The round tile counting what the line leaves out. */
function more(count: number, size: number): SatoriElement {
  return box({ alignItems: 'center', justifyContent: 'center', flexShrink: 0, width: size, height: size, borderRadius: size / 2, background: COLORS.lagoon50, color: COLORS.lagoonDeep, fontSize: size > 60 ? 28 : 24, fontWeight: 600 }, `+${count}`);
}

function footer(): SatoriElement {
  return box({ alignItems: 'center', justifyContent: 'space-between' }, [paymapLogo(1.5), box({ fontSize: 30, fontWeight: 600, color: COLORS.lagoon }, SITE)]);
}
