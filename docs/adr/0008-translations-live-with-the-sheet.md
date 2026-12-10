# 0008. French versions of a sheet live in its folder

Date: 2026-12-08
Status: superseded by [0010](0010-languages-in-the-row.md)

## Context

All French versions of the free text of the sheets were in one file of about
1,000 lines. Nearly every translation (505 of 508) served a single provider, yet
that one file was touched by almost every pull request on a sheet, so two
contributors working on different providers conflicted.

## Decision

A verified sheet is a folder, and its French versions are in
`data/providers/<slug>/fr.json`: the English text of the sheet as key, its French
version as value. The site merges the files into one table, so pages do not
change. The tests check, provider by provider, that every text a verified sheet
shows has a version in its own file, that the file holds nothing the sheet does
not show, and that one English text never has two different French versions.

A text shared by several providers is written in each file.

## Consequences

- A pull request on one provider touches only that provider's folder.
- An error names the provider and the text concerned.
- A sheet keeps the English text as key: reworded English text needs its French
  version updated, which the tests report.
