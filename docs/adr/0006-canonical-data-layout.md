# 0006. One canonical layout for provider sheets

Date: 2026-12-08
Status: accepted

## Context

Provider sheets were written with one field per line and in no fixed order, so
diffs were noisy and two people wrote the same sheet in two ways.

## Decision

`npm run format:data` rewrites every file of `data/providers` in one layout:
standard JSON with two-space indentation, except that a list or object holding
only plain values (`["BJ", "CI"]`, `{"kind": "card"}`) stays on one line when it
fits in 100 columns. Key order and array order are kept as written.
`npm run verify` fails on any other layout.

## Consequences

- Diffs show only the values that changed.
- The formatter refuses to write a file whose parsed content would differ.
