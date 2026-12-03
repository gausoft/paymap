import type { Answers, ContributionKind } from '../../src/contribute/types';
import type { Locale } from '../../src/i18n/locales';
import type { REASONS, STATUSES } from './constants';

export type Status = (typeof STATUSES)[number];

export type Reason = (typeof REASONS)[number];

/** A contribution as the maintainer sees it. */
export interface Entry {
  readonly id: string;
  readonly kind: ContributionKind;
  readonly locale: Locale;
  readonly received: Answers;
  /** The received answers, or the maintainer's version of them. */
  readonly answers: Answers;
  readonly edited: boolean;
  readonly email: string | null;
  readonly status: Status;
  readonly reason: Reason | null;
  readonly issue: number | null;
  readonly receivedAt: string;
  readonly decidedAt: string | null;
  readonly publishedAt: string | null;
}

/** Name of each published provider, by slug. */
export type Directory = ReadonlyMap<string, string>;

export interface Issue {
  readonly title: string;
  readonly body: string;
  readonly labels: readonly string[];
}

/** What the review space needs from outside, replaced in tests and locally. */
export interface ReviewTools {
  readonly now: () => Date;
  /** Whether the request comes from the maintainer. */
  readonly admits: (request: Request) => Promise<boolean>;
  readonly directory: () => Promise<Directory>;
  /** Number of the issue that carries the marker, created when there is none. `null` when GitHub does not answer. */
  readonly openIssue: (issue: Issue, marker: string) => Promise<number | null>;
  readonly asset: (request: Request) => Promise<Response>;
  readonly siteUrl: string;
  readonly repoUrl: string;
}

/** A message above the page: something was done, or could not be. */
export interface Notice {
  readonly tone: 'ok' | 'bad';
  readonly title: string;
  readonly text: string;
  readonly link?: { readonly href: string; readonly label: string };
}
