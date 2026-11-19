/** Languages the site is published in. Must match `i18n.locales` in `astro.config.mjs`. */
export const LOCALES = ['en', 'fr'] as const;

export type Locale = (typeof LOCALES)[number];

/** Language used when neither the address nor the browser names a supported one. */
export const DEFAULT_LOCALE: Locale = 'en';

/** Order of the options in the language switch. */
export const SWITCH_ORDER: readonly Locale[] = ['fr', 'en'];
