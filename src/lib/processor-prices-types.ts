import type { Provider } from '../schema/provider';
import type { FoldedNote } from './folded-note-types';

type Method = Provider['fees'][number]['method'];

/** Prices that depend on who processes the payment, the cheapest processor first. */
export interface ProcessorPrices {
  processors: Processor[];
  notes: FoldedNote[];
}

/** One company that processes payments for the provider, with its prices. */
export interface Processor {
  name: string;
  logo: string | undefined;
  prices: ProcessorPrice[];
  /** What the source says of this processor alone, kept in view. */
  remarks: string[];
}

/** One price and what it covers. */
export interface ProcessorPrice {
  rate: string;
  reach: ProcessorReach[];
}

/** Methods that hold in the same countries, so no pair the source does not give can be read. */
export interface ProcessorReach {
  methods: Method[];
  /** Country codes, in the order of the coverage. */
  countries: string[];
}
