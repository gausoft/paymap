import type { GlossaryGroup } from '../schema/glossary';
import type { BrandLogo, Logo, MethodLogo } from '../schema/logo';
import type { Brand, Country, Currency, Place, Regulator } from '../schema/reference';
import type { Register } from '../schema/register';
import type { Provider } from '../schema/provider';

export interface ProviderFile {
  /** Path relative to the repository root, for error messages. */
  file: string;
  provider: Provider;
}

export interface RegisterFile {
  file: string;
  register: Register;
}

/** A section of the glossary and the file it was read from. */
export interface GlossaryFile {
  file: string;
  group: GlossaryGroup;
}

export interface Dataset {
  providers: ProviderFile[];
  countries: Country[];
  places: Place[];
  currencies: Currency[];
  brands: Brand[];
  regulators: Regulator[];
  registers: RegisterFile[];
  logos: Logo[];
  brandLogos: BrandLogo[];
  methodLogos: MethodLogo[];
  /** Sections of the glossary, in page order. */
  glossary: GlossaryFile[];
}

export interface Issue {
  file: string;
  path: string;
  message: string;
}

export interface LoadResult {
  dataset: Dataset;
  issues: Issue[];
}

/** Identifiers that references in data files may point to. */
export interface KnownIds {
  countries: Set<string>;
  currencies: Set<string>;
  brands: Set<string>;
  regulators: Set<string>;
  providers: Set<string>;
}

export type Report = (path: string, message: string) => void;

/** What a reference check needs: the known identifiers and where to report. */
export interface ReferenceContext {
  known: KnownIds;
  report: Report;
}

/** A `source` key found in a record, and where it was found. */
export interface SourceReference {
  path: string;
  key: string;
}
