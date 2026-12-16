import { FRENCH_TEXT_LANGUAGE, SOURCE_TEXT_LANGUAGE } from './text-languages';
import { replaceTexts } from './translatable-texts';

/** The English and French texts written side by side in a part of a sheet (`wrapped`, as `replaceTexts` walks it). */
export function textPairs(wrapped: Record<string, unknown>): [english: string, french: string][] {
  const pairs: [string, string][] = [];

  replaceTexts(structuredClone(wrapped), (value) => {
    const english = ownText(value, SOURCE_TEXT_LANGUAGE);
    const french = ownText(value, FRENCH_TEXT_LANGUAGE);

    if (english !== undefined && french !== undefined) {
      pairs.push([english, french]);
    }

    return value;
  });

  return pairs;
}

/** The text a text object holds in a language, ignoring inherited properties. */
function ownText(value: unknown, language: string): string | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value) || !Object.hasOwn(value, language)) {
    return undefined;
  }

  const text = (value as Record<string, unknown>)[language];

  return typeof text === 'string' ? text : undefined;
}
