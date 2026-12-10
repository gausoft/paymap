import type { LoadContext } from './load-types';
import { pathInFile, type PartLayout } from './provider-parts';
import { REQUIRED_TEXT_LANGUAGES, SOURCE_TEXT_LANGUAGE, TEXT_LANGUAGES } from './text-languages';
import { replaceTexts } from './translatable-texts';

/** A data file of a sheet folder, for the reports about its texts. */
export interface TextPart {
  /** Path of the data file, relative to the repository root. */
  file: string;
  layout: PartLayout;
  /** A verified sheet writes each displayed text in every required language. */
  verified: boolean;
}

/**
 * Replaces, in place, every text written in several languages (`{ "en": "...", "fr": "..." }`) by its English text,
 * so the schema sees the sheet as it always did. A verified sheet must write every displayed text that way;
 * a draft may keep a plain text. Returns false when something is reported.
 */
export function resolveTexts(ctx: LoadContext, part: TextPart, wrapped: Record<string, unknown>): boolean {
  let ok = true;
  const report = (path: string, message: string): void => {
    ctx.issues.push({ file: part.file, path: pathInFile(part.layout, path), message });
    ok = false;
  };

  replaceTexts(wrapped, (value, path) => {
    if (typeof value === 'string') {
      if (part.verified) report(path, `A verified sheet writes each text in every language: use { "en": "...", "fr": "..." } here`);
      return value;
    }

    if (isRecord(value)) {
      return english(value, part.verified, (message) => report(path, message));
    }

    return value;
  });

  return ok;
}

/**
 * The English text of a text written in several languages, once the languages are checked.
 * A verified sheet needs every required language; a draft needs only the English text the schema reads.
 */
function english(value: Record<string, unknown>, verified: boolean, report: (message: string) => void): unknown {
  for (const key of Object.keys(value).filter((language) => !(TEXT_LANGUAGES as readonly string[]).includes(language))) {
    report(`Unknown language "${key}": a text holds only ${TEXT_LANGUAGES.join(', ')}`);
  }

  for (const language of verified ? REQUIRED_TEXT_LANGUAGES : [SOURCE_TEXT_LANGUAGE]) {
    if (!Object.hasOwn(value, language)) {
      report(`Missing the "${language}" text`);
    }
  }

  for (const language of TEXT_LANGUAGES.filter((candidate) => Object.hasOwn(value, candidate))) {
    const text = value[language];

    if (typeof text !== 'string' || text.trim() === '') {
      report(`The "${language}" text must be a non-empty string`);
    }
  }

  return value[SOURCE_TEXT_LANGUAGE];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
