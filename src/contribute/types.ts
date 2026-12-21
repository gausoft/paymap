import type { Family } from '../lib/catalogue-types';
import type { METHODS, PERIODS, PROFILES, RATING_FIELDS, TOPICS } from './constants';

/** The guided forms. */
export type ContributionKind = 'report' | 'suggest' | 'experience';

/** The forms that run in four steps, with the shared frame. The experience form has its own flow. */
export type StepKind = Exclude<ContributionKind, 'experience'>;

export type StepNumber = 1 | 2 | 3 | 4;

export type Topic = (typeof TOPICS)[number];

export type MethodChoice = (typeof METHODS)[number];

export type Profile = (typeof PROFILES)[number];

export type Period = (typeof PERIODS)[number];

/** The five aspects of a provider an experience is rated on. */
export type RatingField = (typeof RATING_FIELDS)[number];

export type FamilyChoice = Family | 'unknown';

/** What the visitor answered, by field name. A field left empty has no entry. */
export type Answers = Readonly<Record<string, readonly string[]>>;

/** Every reason an answer can be refused. Each has a message in both languages. */
export type ErrorCode =
  | 'service'
  | 'topic'
  | 'value'
  | 'source'
  | 'seen_on'
  | 'name'
  | 'listed'
  | 'website'
  | 'family'
  | 'links'
  | 'linked'
  | 'email'
  | 'credit_name'
  | 'licence'
  | 'profile'
  | 'country'
  | 'period'
  | 'rating'
  | 'story'
  | 'too_long';

export interface FieldError {
  readonly field: string;
  readonly code: ErrorCode;
}

/** What a form sends to the private service. */
export interface Submission {
  /** Made once per form, so that sending again never counts twice. */
  readonly id: string;
  readonly kind: ContributionKind;
  readonly locale: string;
  /** Proof that the visitor is a person. */
  readonly challenge: string;
  readonly answers: Answers;
}

/** One published fee a visitor can point at: `Orange Money, Côte d’Ivoire`, `Collection`, `2 %`. */
export interface FeeOption {
  readonly label: string;
  readonly detail: string;
  readonly rate: string;
  readonly flag: string;
}

/** A provider the report form can be about. */
export interface ProviderOption {
  readonly slug: string;
  readonly name: string;
  readonly href: string;
  readonly family: Family | null;
  readonly countries: string;
  /** Square logo, or `null` when the letter badge is shown. */
  readonly mark: string | null;
  readonly fees: readonly FeeOption[];
}

/** A family as a tag: its name and its drawing, written at build time. */
export interface FamilyTag {
  readonly label: string;
  readonly icon: string;
}

/** A published provider, for the notice that it is already listed. */
export type ListedProvider = Pick<ProviderOption, 'slug' | 'name' | 'href'>;

export interface CountryOption {
  readonly code: string;
  readonly name: string;
  readonly flag: string;
}

/** One line of a search list. */
export interface PickerOption {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  /** Logo or flag, or `null` for the letter badge. */
  readonly image: string | null;
}
