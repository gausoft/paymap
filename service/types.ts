import type { Submission } from '../src/contribute/types';

/** The part of a Cloudflare D1 database the service uses. */
export interface Database {
  prepare(query: string): Statement;
}

export interface Statement {
  bind(...values: (string | number | null)[]): Statement;
  run(): Promise<unknown>;
  first(): Promise<Readonly<Record<string, unknown>> | null>;
  all(): Promise<{ readonly results: readonly Readonly<Record<string, unknown>>[] }>;
}

/** What the service is given when it is deployed. */
export interface Environment {
  readonly DB: Database;
  readonly TURNSTILE_SECRET: string;
  /** Key of the sender digests. */
  readonly SENDER_KEY: string;
  /** Host a solved challenge must come from. */
  readonly CHALLENGE_HOST: string;
}

/** Names needed by the private review space only. */
export interface ReviewEnvironment extends Environment {
  readonly ASSETS: { fetch(request: Request): Promise<Response> };
  readonly REVIEW_HOST: string;
  /** Address of the Access team, such as `https://team.cloudflareaccess.com`. */
  readonly ACCESS_TEAM: string;
  readonly ACCESS_AUD: string;
  /** The one e-mail let in. A secret: it is personal data. */
  readonly REVIEWER: string;
  readonly GITHUB_REPO: string;
  readonly GITHUB_TOKEN: string;
}

/** A contribution as it is kept: the e-mail apart from the answers. */
export interface Contribution extends Submission {
  readonly email: string | null;
}

/** A challenge answer to check. */
export interface ChallengeCheck {
  readonly secret: string;
  readonly host: string;
  readonly token: string;
  readonly address: string;
}

/** What a request needs from outside, replaced in tests. */
export interface Tools {
  readonly now: () => Date;
  readonly isHuman: (check: ChallengeCheck) => Promise<boolean>;
}
