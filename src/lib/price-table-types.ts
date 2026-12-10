import type { Provider } from '../schema/provider';
import type { CoverageRow } from './site-types';

type Method = Provider['fees'][number]['method'];

/** Fees compared country by country, for prices that depend on who processes the payment. */
export interface PriceTable {
  columns: PriceColumn[];
  rows: PriceRow[];
  /** The amount added to every rate, `100 XOF`, or empty. */
  fixed: string;
  /** The note most fees share, said once under the table. */
  note: string;
  /** Notes several countries repeat, said once under the table with the countries they concern. */
  repeated: RepeatedNote[];
}

export interface RepeatedNote {
  note: string;
  /** Country codes, in the order of the rows. */
  countries: string[];
  /** True when every country of the table carries the note. */
  everywhere: boolean;
}

export interface PriceColumn {
  kind: Method['kind'];
  label: string;
  short: string;
}

export interface PriceRow {
  country: string;
  /** One per column, in column order. */
  cells: PriceCell[];
  methods: CoverageRow['methods'];
  processors: Processor[];
  /** Notes of this country that differ from the shared one. */
  notes: string[];
}

/** `unstated`: the country lists it but no price is published for it. `absent`: the country does not list it. */
export type PriceCell = { state: 'priced'; rate: string } | { state: 'unstated' } | { state: 'absent' };

/** One of the plans the fees name: whoever processes the payment, with its rates. */
export interface Processor {
  name: string;
  logo: string | undefined;
  rates: Array<{ label: string; rate: string }>;
}
