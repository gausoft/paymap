import type { PointLevel } from './transparency-types';

/** Sign of each level on a transparency chip: done, half done, not published (red). */
export const POINT_MARKS: Readonly<Record<PointLevel, string>> = { yes: '✓', partial: '◐', no: '✕' };
