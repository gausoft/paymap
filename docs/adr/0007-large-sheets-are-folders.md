# 0007. A large provider sheet is a folder of themed files

Date: 2026-12-08
Status: accepted

## Context

The most complete sheets reached 2,000 lines in one file. A fee change was lost
in a large diff, two pull requests on the same sheet conflicted, and a
contributor could not find a value without scrolling through everything.

## Decision

A sheet over 150 lines is written as a folder `data/providers/<slug>/`, one file
per theme: `sheet.json` (identity, required), `sources.json`, `coverage.json`,
`fees.json`, `settlements.json`, `profile.json` (integration, onboarding,
operations, capabilities) and `licences.json` (licences and absences from
registers). The loader puts the files back together as the single object the
schema describes, so the site, the open data and the schema do not change. A
small sheet stays a single `<slug>.json`.

A file holding a key that belongs to another file, or a file the folder may not
hold, is reported by `npm run validate`.

## Consequences

- A change to fees touches only `fees.json`.
- Issues are reported against the folder, with the path of the key.
- Translations and logos are not moved by this decision.
