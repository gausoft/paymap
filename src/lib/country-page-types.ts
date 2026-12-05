import type { Brand } from '../schema/reference';
import type { Money, Quote } from './fee-quote-types';
import type { BadgeLogo } from './site-types';
import type { HeroLicence, HeroMethod, HeroProvider } from './hero-types';

/** A service as one row of a country page. */
export interface CountryService {
  slug: string;
  name: string;
  /** The name where room is short, the full name when the record gives none. */
  short: string;
  href: string;
  initial: string;
  mark?: BadgeLogo['src'] | undefined;
  /** The licence its seal names: one granted here, else the first one, shown with its country. */
  licence: HeroLicence | undefined;
  /** Whether a licence of this country is sourced. */
  licensedHere: boolean;
  /** `undefined` when no source says whether individuals may open an account. */
  individuals: boolean | undefined;
}

export interface CountryRow {
  service: CountryService;
  /** The service announces the kind (mobile money) in this country without naming the network. */
  unnamed: boolean;
  quote: Quote | null;
}

/** A way to pay in the country, with every service that may collect it: priced rows first, each group by name. */
export interface CountryMethod extends HeroMethod {
  short: string;
  rows: CountryRow[];
  /** Services that name this method. Only these are counted and cited. */
  named: CountryService[];
}

export interface CountryView {
  code: string;
  currency: string;
  /** Round amount the fees are quoted on. */
  amount: number;
  /** Services collecting in the country, by name. */
  services: CountryService[];
  /** Most offered first. */
  methods: CountryMethod[];
  /** First and last day the quoted rates were read; absent when none is quoted. */
  rates: { from: string; to: string } | undefined;
}

/** What every method of a country is read against. */
export interface CountryContext {
  code: string;
  money: Money;
  services: readonly CountryService[];
  providers: readonly HeroProvider[];
  brands: readonly Brand[];
}
