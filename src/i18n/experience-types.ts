import type { Period, Profile, RatingField } from '../contribute/types';

/** One aspect of a provider an experience is rated on. */
export interface AspectStrings {
  /** The aspect as a title, in the summary and the public task: `Opening an account`. */
  readonly label: string;
  /** The question of its screen. */
  readonly question: string;
  /** Short name, for a line of notes. */
  readonly short: string;
  /** What 1 means. */
  readonly low: string;
  /** What 5 means. */
  readonly high: string;
}

/** Texts of the experience form: one question per screen. `{…}` parts are replaced in the browser. */
export interface ExperienceStrings {
  readonly title: string;
  readonly description: string;
  readonly heading: string;
  readonly intro: string;
  readonly progress: string;
  readonly contextChange: string;
  /** The question of each screen, by screen name. */
  readonly questions: Readonly<Record<string, string>>;
  readonly servicePlaceholder: string;
  readonly serviceNone: string;
  readonly profiles: Readonly<Record<Profile, string>>;
  readonly profileHelp: Readonly<Record<Profile, string>>;
  readonly countryPlaceholder: string;
  readonly periods: Readonly<Record<Period, string>>;
  readonly aspects: Readonly<Record<RatingField, AspectStrings>>;
  readonly notConcerned: string;
  readonly ratingValue: string;
  readonly storyPlaceholder: string;
  readonly storyHelp: string;
  readonly storyCount: string;
  readonly linkedNo: string;
  readonly linkedYes: string;
  readonly proofLabel: string;
  readonly proofHelp: string;
  readonly credit: string;
  readonly licence: string;
  readonly notAutomatic: string;
  readonly recap: {
    readonly service: string;
    readonly profile: string;
    readonly country: string;
    readonly period: string;
    readonly notes: string;
    readonly story: string;
    readonly linked: string;
    readonly proof: string;
    readonly contact: string;
    readonly none: string;
  };
  readonly done: {
    readonly heading: string;
    readonly note: string;
    readonly again: string;
    readonly reviewed: string;
    readonly reviewedText: string;
    readonly published: string;
    readonly publishedText: string;
  };
}
