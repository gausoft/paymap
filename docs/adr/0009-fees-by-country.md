# 0009. A long fee table is written one file per country

Date: 2026-12-08
Status: accepted, amended by [0010](0010-languages-in-the-row.md)

## Context

A fee row takes about ten lines of JSON and a sheet has one row per country and
way to pay, so the fee file was the longest of every sheet (up to 894 lines).
Only fee files were still long: 14 files over 300 lines, all of them fees.

## Decision

A sheet folder may hold a `fees/` folder in place of `fees.json`, with one file
per country named after its code (`fees/bj.json`), each a list of fee rows
written exactly like the rows of `fees.json`. The loader puts them back
together, countries in alphabetical order and rows in file order, so the schema,
the site and the open data still see one list of rows.

Writing the fees both ways, or a file not named after a country, is reported by
`npm run validate`. A sheet with fees in a single country keeps `fees.json`.

Nothing is condensed: a row is written in full, one value per line.

## Consequences

- No fee file is over 190 lines; correcting a rate in Benin opens `fees/bj.json`.
- Two contributors correcting different countries no longer touch the same file.
- Rows of a country are kept together, so the order of rows in the open data can
  differ from before for sheets whose rows were interleaved by country.
