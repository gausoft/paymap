import { LOCALES } from '../i18n/locales';

/**
 * Site paths, without locale prefix, that have a page in every locale. A path left
 * out is shown as "Soon" text instead of a link; adding it here turns every link to
 * it back on.
 */
const LIVE_PATHS: ReadonlySet<string> = new Set(['/', '/chat', '/providers', '/countries', '/glossary', '/contribute', '/contribute/report', '/contribute/suggest', '/contribute/experience', '/privacy']);

/** Pages built from a pattern, matched on the path without locale: one per provider, one per country. */
const LIVE_PATTERNS: readonly RegExp[] = [/^\/providers\/[a-z0-9-]+$/, /^\/countries\/[a-z0-9-]+$/];

/** Whether a link target has a page. Absolute URLs are always taken as live. */
export function isLive(href: string): boolean {
  if (!href.startsWith('/')) return true;

  const path = barePath(href);

  return LIVE_PATHS.has(withoutLocale(path)) || LIVE_PATTERNS.some((pattern) => pattern.test(withoutLocale(path)));
}

/** `/fr/method/#sources` → `/fr/method`: no anchor, no query, no trailing slash. */
function barePath(href: string): string {
  const bare = href.split(/[?#]/)[0] ?? '/';

  return bare.length > 1 ? bare.replace(/\/+$/, '') : bare;
}

/** `/fr/method` → `/method`, `/fr` → `/`. */
function withoutLocale(path: string): string {
  const [, first, ...rest] = path.split('/');

  if (!LOCALES.some((locale) => locale === first)) return path;

  return `/${rest.join('/')}`;
}
