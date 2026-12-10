# 0010. A verified sheet writes each text in every language, where it is used

Date: 2026-12-10
Status: accepted
Supersedes: [0008](0008-translations-live-with-the-sheet.md)

## Context

Decision 0008 kept the French versions in a separate table keyed by the full English
sentence. The key broke at the slightest rewording, the English sentence existed
twice, and a reader had to open a second file and find the sentence to see its
translation. Other designs (short identifiers, translation files beside each data
file matched by path or by position) added an indirection or an alignment to keep right.

## Decision

In a verified sheet folder, every text the site shows (the fields the site shows: summary, notice, notes, fee plans, documents, refused activities) is an
object holding the text in each language, at the place where it is used:

```json
"note": { "en": "Paid the next day", "fr": "Payé le lendemain" }
```

The files keep their shape: lists of rows stay lists of objects, with no key or
identifier added. `en` before `fr` is the writing convention, not something the
loader requires; `npm run format:data` keeps the order of keys as written
([0006](0006-canonical-data-layout.md)), so it holds once written.

The loader replaces each such object by its English text before the schema is
applied, so the site, the open data and the schema see exactly the sheet they saw
before. The French table the pages read is derived from the two values of each object.
`src/lib/text-languages.ts` is the one place that lists the languages: a text may use
the accepted ones, and a verified sheet must have the required ones. A key that is
not an accepted language is refused, which catches a typo; a new language is one
more entry in that list and one more key in the texts.

A verified sheet is a folder: the loader refuses a verified sheet written as one
file, since its texts could not be checked in each language there. Drafts, single
file or folder, keep plain text, or an object with at least `en`.

The loader reports, with file and path: a plain text in a verified sheet, an object
missing `en` (or, in a verified sheet, `fr`), an empty text, an unknown language. The tests check that a
verified sheet is fully covered and that one English text never has two French
versions.

Fee files are named after their country in lowercase (`fees/ci.json`, which changes
the capital letters of [0009](0009-fees-by-country.md)); the loader checks that the
rows of a file are for that country.

## Consequences

- A text and its translation are side by side: a human reads one row, and a diff
  shows both.
- No file to pair and no position to keep aligned: adding, removing or reordering
  rows moves their texts with them.
- A new language is one more key per text, and a tool can extract or fill that key.
- Rows are longer. The formatter (0006) writes an object that does not fit in 100
  columns one key per line, so a long note shows its English and French texts on
  separate lines; a short pair stays on one line.
