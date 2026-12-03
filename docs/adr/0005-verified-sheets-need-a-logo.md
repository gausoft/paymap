# 0005. A verified sheet needs a logo

Date: 2026-12-03
Status: accepted. Amends 0004.

## Context

Two sheets were published with the letter badge although the provider had an
official icon: nothing checked for it.

## Decision

A sheet cannot be verified without its `mark` logo, under the rules of 0004.
A draft keeps the letter badge until a file meets those rules.

## Consequences

- The build fails when a verified provider has no `mark`.
- A removal request on a verified sheet also calls for a decision on that
  sheet.
