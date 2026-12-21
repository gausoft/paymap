import type { Locale } from '../i18n/locales';
import { dataText } from '../i18n/data-text';
import type { FoldedNote } from './folded-note-types';
import type { CoverageView } from './site-types';

/** The notes of the coverage, each with the flags of its countries unless it concerns every one listed. */
export function coverageNotes(view: CoverageView, locale: Locale): FoldedNote[] {
  return view.notes.map((note, index) => {
    const countries = view.scopes[index]?.countries ?? [];
    const text = dataText(locale, note);

    return countries.length === view.rows.length ? { text } : { text, countries };
  });
}
