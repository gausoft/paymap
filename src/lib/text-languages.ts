/** The languages a text of a sheet may be written in: the keys of `{ "en": "...", "fr": "..." }`. Add a language here, once. */
export const TEXT_LANGUAGES = ['en', 'fr'] as const;

export type TextLanguage = (typeof TEXT_LANGUAGES)[number];

/** The languages every text of a verified sheet must have (a draft needs only the English one). A language may be accepted before it is required. */
export const REQUIRED_TEXT_LANGUAGES: readonly TextLanguage[] = ['en', 'fr'];

/** The language the dataset, the schema and the open data read: the English text. */
export const SOURCE_TEXT_LANGUAGE: TextLanguage = 'en';

/** The language the site's French table is made from. */
export const FRENCH_TEXT_LANGUAGE: TextLanguage = 'fr';
