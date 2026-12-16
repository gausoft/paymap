import type { Locale } from '../i18n/locales';
import type { Provider } from '../schema/provider';

/** A verified record as downloaded: the data file as it is, with the addresses of its sheet. */
export type OpenDataRecord = Provider & { sheets: Readonly<Record<Locale, string>> };

/** The whole download: what it is, under which terms, and the verified records. */
export interface OpenData {
  name: string;
  license: string;
  attribution: string;
  repository: string;
  /** Latest date written in any record, empty when none is. */
  updated: string;
  providers: OpenDataRecord[];
}
