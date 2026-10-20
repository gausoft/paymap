# 0001. Git is the database

Date: 2026-10-20
Status: accepted

## Context

The directory must be open, auditable and easy to contribute to, with every
change reviewed by a maintainer before publication. It must run on any static
host.

## Decision

All data lives in versioned files in this repository, one file per provider.
Contributions arrive as pull requests, either directly or generated from issue
forms. A merged pull request is the only way to publish. The site is a static
build of the data.

## Consequences

- Git history is the audit trail for every value.
- No database, no accounts, no backend to secure or host.
- Contributors need a GitHub account. This also attributes every
  contribution and every review.
- Validation runs in CI against a single schema, the same one used by the
  build.
