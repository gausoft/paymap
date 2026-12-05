import { assistantEn } from './assistant-en';
import { assistantFr } from './assistant-fr';
import type { AssistantStrings } from './assistant-types';
import type { Locale } from './locales';

const STRINGS: Readonly<Record<Locale, AssistantStrings>> = { en: assistantEn, fr: assistantFr };

/** The assistant strings of a language. */
export function assistantStrings(locale: Locale): AssistantStrings {
  return STRINGS[locale];
}
