# 0006. One canonical layout for provider sheets

Date: 2026-12-08
Status: accepted

## Context

Provider sheets were written with one field per line. A fee row took ten lines,
so sheets of two thousand lines were common and a one-value change was lost in
a large diff.

## Decision

`npm run format:data` rewrites every file of `data/providers` in one layout:
an object or array that fits in 140 columns stays on one line, the others get
one entry per line, and short fields of an object share a line. Key order and
array order are kept as written. `npm run verify` fails on any other layout.

## Consequences

- The 101 sheets went from 20,860 to 8,910 lines with identical content.
- Diffs show one line per fee row or source.
- The formatter refuses to write a file whose parsed content would differ.
