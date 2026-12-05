# 0006. The assistant answers without a language model

Date: 2026-12-05
Status: proposed.

## Context

Visitors want to describe their case ("I sell event passes in Abidjan,
without a company") and get the services that fit, instead of filling a
long form. The answer must keep the rules of 0002: every figure comes from
a sourced, verified sheet, and an unknown is never a yes or a no.

## Decision

The assistant runs in the browser, on data built with the site, like the
search window. A free message is read with the site search (countries and
their cities, payment brands, stated features). What it does not say
becomes a question, asked one at a time.

Country and payment methods decide which services are listed. Other
conditions only rank them, in three groups: meets every condition, to
confirm (an unknown, no sourced "no"), meets some. A service is never left
out for an unknown answer, and one lacking a payment method asked for
never meets every condition. An amount is read only with its unit, or as
the whole answer to the amount question; a foreign currency is not read.

No language model writes an answer. One may later read free messages into
the same conditions; it never produces a figure.

## Consequences

- The site stays static: no server, no cost per question, nothing to abuse.
- The same engine serves a home page assistant and a floating button.
- A message the search cannot read gets questions, not a guess.
