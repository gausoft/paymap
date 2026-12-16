/** Where the self-hosted counter lives, behind the site's own domain. */
export const ANALYTICS_ORIGIN = 'https://stats.paymap.africa';
export const ANALYTICS_SCRIPT = `${ANALYTICS_ORIGIN}/script.js`;

/** Public identifier of this site in the counter. It identifies a site, it does not grant access. */
export const ANALYTICS_WEBSITE_ID = 'ec3a0d75-7309-4eca-a892-1615a42f2df3';

/** The counter stays silent anywhere else: local previews and forks send nothing. */
export const ANALYTICS_DOMAINS = 'paymap.africa';

/** A typed query counts once the visitor has paused this long. */
export const SEARCH_PAUSE_MS = 900;

export const MIN_TERM_LENGTH = 2;
export const MAX_TERM_LENGTH = 60;
export const MAX_TERM_WORDS = 6;
export const MAX_WORD_LENGTH = 24;
