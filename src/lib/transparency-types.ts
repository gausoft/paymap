/** The six integration facts the transparency index reads, in display order. */
export const TRANSPARENCY_POINTS = ['docs', 'sandbox', 'webhooks', 'sdks', 'pricing', 'status'] as const;

export type TransparencyPoint = (typeof TRANSPARENCY_POINTS)[number];

/** `yes` counts 1, `partial` ½, `no` 0. A fact no source publishes is `no`. */
export type PointLevel = 'yes' | 'partial' | 'no';

export interface Transparency {
  points: Record<TransparencyPoint, PointLevel>;
  /** Sum of the points, from 0 to 6 in steps of ½. */
  score: number;
}
