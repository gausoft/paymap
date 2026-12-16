# 0012. The assistant answers from the sheets, a model only reads

Date: 2026-12-13
Status: accepted.

## Context

Visitors describe their case or ask a question in their own words ("I sell
passes without a company", "does X have a test mode?"). Reading those with
word lists alone fails on most sentences. The answer must keep the rules of
0002: every figure comes from a sourced, verified sheet, and an unknown is
never a yes or a no.

## Decision

A language model reads each free sentence and returns only an intent and
criteria: country, payment methods, conditions, named services, glossary
terms. It never writes a sentence shown to the visitor and never produces a
figure. The code writes every answer from the sheets and the glossary, in
the browser. What a sheet does not say is said as such. One-tap answers and
short replies do not call the model.

The model runs behind a small service deployed apart from the site
(`service/assistant`). It keeps no message. A person check, a signed session
and daily limits per session, per address and overall protect it. When it is
unreachable, slow or over its limit, the assistant reads the words alone and
asks its questions one at a time.

## Consequences

- The site stays static and works without the service.
- Running it costs nothing while the daily cap stays under the free quota of
  the model host; a few machines can use up a day.
- A wrong reading gives an off-target answer, never an invented fact.
- Drops the earlier draft of an assistant without a model.
