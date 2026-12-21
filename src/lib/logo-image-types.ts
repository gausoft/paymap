/** What a logo file holds, read from its pixels. */
export interface LogoImage {
  /** The file as an embeddable PNG or JPEG. */
  uri: string;
  /** Its content without the empty border, as an SVG `viewBox` over a square of `PROBE` units. */
  content: string;
  /** The colour to paint a tile the logo covers from side to side, `null` when it needs a margin. */
  ground: string | null;
  /** Drawn almost only in white: it cannot be read on a light tile. */
  pale: boolean;
}

/** Pixels of a square drawing, four bytes each. */
export interface Pixels {
  bytes: Uint8Array;
  side: number;
}

export interface Bounds {
  left: number;
  top: number;
  width: number;
  height: number;
}
