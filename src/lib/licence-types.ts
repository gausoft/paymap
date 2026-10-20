import type { Register } from '../schema/register';
import type { Provider } from '../schema/provider';
import type { RegisterFile, Report } from './dataset-types';

export type Licence = Provider['licences'][number];

export type RegisterEntry = Register['entries'][number];

/** One numbered licence and the register snapshots that constrain it. */
export interface LicenceMatch {
  licence: Licence & { number: string };
  path: string;
  /** Snapshots of the same regulator that list at least one entry of the licence type. */
  covering: RegisterFile[];
  /** URL of the source the licence cites, if declared. */
  sourceUrl: string | undefined;
  report: Report;
}
