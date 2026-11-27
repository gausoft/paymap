import type satori from 'satori';
import type { Locale } from '../i18n/locales';

/** What the preview image of a shared link says: a small label, a large title, one line of detail. */
export interface ShareCard {
  locale: Locale;
  eyebrow: string;
  title: string;
  detail: string;
  /** Square logo of the page's subject, as a site path. */
  logo?: string;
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
