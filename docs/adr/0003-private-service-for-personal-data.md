# 0003. A small private service for personal data

Date: 2026-10-20
Status: accepted

## Context

ADR 0001 keeps all published data in Git, with no backend. Two needs do not
fit a public repository:

- People without a GitHub account must be able to contribute, step by step.
- An experience review needs a verified e-mail and a proof of use, and a
  provider claims its page with an e-mail on its own domain. E-mail addresses
  and proofs are personal data and must never be public.

## Decision

Published data stays in Git, exactly as in ADR 0001. A small private service
is added next to the static site. It only:

- verifies e-mail addresses and holds proofs of use until they are reviewed;
- turns a contribution made without an account into an issue in this
  repository, without any personal data in it;
- filters spam before anything reaches the repository.

The service never publishes. Publication is still a merged pull request.

Until the service exists, contributions go through GitHub issue forms only.

## Consequences

- The site stays static and can be rebuilt from the repository alone.
- The service has its own small database, holding personal data only, with a
  retention limit and deletion after review.
- A fork of this repository gets every published fact, and no personal data.
