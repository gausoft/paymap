import type { OperationId } from './site-types';
import { CONTRIBUTE_ICONS } from '../contribute/icons';

/** Drawings of sheet sections and points, on an 18 by 18 grid, stroked in the current colour. */
export const SECTION_ICONS = {
  coverage: CONTRIBUTE_ICONS.globe,
  fees: CONTRIBUTE_ICONS.percent,
  settlements: CONTRIBUTE_ICONS.bank,
  onboarding: CONTRIBUTE_ICONS.id,
  integration: CONTRIBUTE_ICONS.code,
  licences: CONTRIBUTE_ICONS.seal,
  privateFees: '<path d="M3 5.5h12v9H3zM6 9h6M6 11.5h3.5"/><path d="M6 5.5V4a3 3 0 0 1 6 0v1.5"/>',
} as const;

/** One drawing per point of the operations section. */
export const OPERATION_ICONS: Readonly<Record<OperationId, string>> = {
  balance: '<path d="M2.5 5.5h13v9h-13zM2.5 8.5h13M11 11.5h2"/>',
  limits: CONTRIBUTE_ICONS.percent,
  recurring: '<path d="M14.5 7A6 6 0 0 0 4 5.5L2.5 7M2.5 3.5V7H6M3.5 11A6 6 0 0 0 14 12.5l1.5-1.5M15.5 14.5V11H12"/>',
  plugins: CONTRIBUTE_ICONS.shop,
  payout: '<path d="M2.5 9L15.5 3l-4 12.5L8.5 10z"/>',
  prohibited: '<circle cx="9" cy="9" r="6.5"/><path d="M4.5 4.5l9 9"/>',
};
