import type { Provider } from '../schema/provider';

type Fee = Provider['fees'][number];

/** Fees of one direction (collection, payout...): one card per country. */
export interface FeeSection {
  direction: Fee['direction'];
  /** What every fee of the direction shares, said once under its title. */
  shared: string;
  /** The parts of `shared` that qualify the price (plan, payer, VAT), and its note apart. */
  sharedFacts: string[];
  sharedRemark: string;
  /** Notes that several countries repeat, said once here with the methods and countries they concern. */
  groups: FeeGroupNote[];
  /** Set when every fee of the direction is one and the same rate: it is then said once, with no card. */
  uniform: FeeUniform | null;
  cards: FeeCountry[];
}

/** The one rate of a direction, and every method it applies to with its countries. */
export interface FeeUniform {
  rate: string;
  /** Cap, floor and amount band, under the rate. */
  limits: string;
  /** The widest reach first, ties in data order. */
  methods: FeeReach[];
}

/** One method and the countries a note or a rate concerns; `chip` is `null` when the sheet has a single method of its own. */
export interface FeeReach {
  chip: FeeChip | null;
  /** Country codes, in the order of the cards. */
  countries: string[];
  /** True when every country of the direction is in `countries`. */
  everywhere: boolean;
}

/** A note word for word the same on lines of several countries. */
export interface FeeGroupNote {
  note: string;
  methods: FeeReach[];
}

export interface FeeCountry {
  country: string;
  /** What the rates read from a merchant account share, empty when the card has none apart. */
  unpublished: string;
  /** What every fee of the country shares, said once at the top of its card. */
  common: string;
  /** The part of `common` that comes from the sheet itself, and `common` without it. */
  commonRemark?: string;
  commonRest?: string;
  /** Set when the remark is said above the cards: the text to print instead of `common`. */
  commonShown?: string;
  /** The fees outside any plan first, then one block per plan in data order. */
  blocks: FeeBlock[];
}

export interface FeeBlock {
  /** `null` for the fees outside any plan, or when the direction has a single plan. */
  plan: string | null;
  /** What every fee of the plan shares, said once under its name. */
  common: string;
  /** The part of `common` that comes from the sheet itself, and `common` without it. */
  commonRemark?: string;
  commonRest?: string;
  lines: FeePriceLine[];
}

/** One method of a country at its rate, with the conditions written out. */
export interface FeePriceLine {
  chips: FeeChip[];
  rate: string;
  /** Cap, floor and amount band, under the rate. */
  limits: string;
  /** The conditions of the line, in full sentences. */
  note: string;
  /** The amount band of a tiered fee, and what it costs, to sum its schedule up. */
  band?: string;
  cost?: FeeCost;
  /** The source says "from": the lowest price, not the price of each method. */
  starting?: true;
  /** Who a restricted rate is for. */
  restriction?: string;
  /** The next line is another method of the same group: no separator between them. */
  joined: boolean;
  /** Said once above the first line of a group of lines that carry the same note. */
  groupNote?: string;
  /** The line belongs to such a group. */
  grouped?: true;
  /** The rate is a precise one (band, floor, cap, "from", "about", restriction): its note never leaves the line. */
  precise?: true;
  /** The part of `note` that comes from the sheet itself, apart from payer, VAT and origin. */
  remark?: string;
  /** `note` without `remark`: what the line still says when the remark is said elsewhere. */
  rest?: string;
  /** Set when the remark is said elsewhere (above the cards, or under its group): the text to print instead of `note`, which stays whole as data. */
  shown?: string;
}

/** Sort key of a fee, cheapest first: free, then percentage, then fixed amount alone. */
export interface FeeCost {
  rank: number;
  percent: number;
  fixed: number;
  currency: string | undefined;
}

/** A card without brand is named by its origin; any other method shows its own chip. */
export type FeeChip = { kind: 'card'; label: string } | { kind: 'method'; method: Fee['method'] };
