import type satori from 'satori';
import type { Locale } from '../i18n/locales';
import type { Family } from './catalogue-types';

/** What the preview image of a shared link says: a small label, a large title, one line of detail. */
export interface ShareCard {
  locale: Locale;
  eyebrow: string;
  title: string;
  detail: string;
  /** Square logo of the page's subject, as a site path. */
  logo?: string;
  /** Set on a provider sheet: the image then shows what the sheet says instead of the detail line. */
  profile?: ProviderProfile;
}

/** A logo as a site path, with whether it carries the name (wide) or is a square mark. */
export interface ProfileLogo {
  src: string;
  wide: boolean;
}

/** What a provider sheet shows at a glance. Every field comes from the sheet; an absent one is left out of the image. */
export interface ProviderProfile {
  /** Family labels in the page language, at most two. */
  families: Array<{ family: Family; label: string }>;
  /** Initial of the name, drawn when the provider has no logo. */
  initial: string;
  /** What the provider does, in the page language: collect and send money. */
  abilities: string[];
  /** Country codes and names in sheet order, with the label that counts them. */
  countries: { codes: string[]; names: string[]; label: string };
  /** Payment networks with a published logo, most widespread first, and how many networks the sheet names in all. */
  methods: { logos: ProfileLogo[]; total: number; label: string };
}

/** A card and the address its image is published at, relative to `/og/`, without extension. */
export interface ShareCardPage {
  path: string;
  card: ShareCard;
}

/** A node of the tree satori draws: a box with its style, or an image. */
export interface SatoriElement {
  type: 'div' | 'img';
  props: {
    style?: Record<string, string | number>;
    children?: SatoriElement | string | Array<SatoriElement | string>;
    src?: string;
    width?: number;
    height?: number;
  };
}

export type SatoriInput = Parameters<typeof satori>[0];
export type SatoriFonts = Parameters<typeof satori>[1]['fonts'];
