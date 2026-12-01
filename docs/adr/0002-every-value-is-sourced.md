# 0002. Every value is sourced

Date: 2026-10-20
Status: accepted

## Context

Existing comparisons of African payment providers contradict each other and
rarely cite a source or a date. A directory that rates providers must be able
to defend every value it shows.

## Decision

Each provider file declares its sources once, in a `sources` map. Every
claim (coverage, licence, fee, integration, onboarding, incident) points to
one of them by key. A source records:

- `url`: where the value was observed;
- `kind`: regulator register, official page, official documentation, press,
  integrator evidence or third party;
- `observed_at`: the date of observation;
- `confidence`, implied by `kind` (`high` for registers and official pages,
  `medium` for press and integrator evidence, `low` for third parties) and
  overridable when an official page contradicts itself.

A claim without a source, a reference to an undeclared source, or a declared
source nobody uses fails validation.

Only five fields are editorial and need no source: `name`, `website`,
`integration.docs_url`, `families` and `summary`. Everything else is a
claim, including `headquarters`, `parent` and `lifecycle`. A lifecycle is
omitted when the provider is active; any other state (beta, acquired,
merged, closed, suspended) is a sourced claim.

A `summary` describes what the provider does, in plain words. It must not
assert a fact absent from the sourced fields of the same record: no country
list, acquisition, owner, licence, sanction, founding date or member count
unless a sourced field states it. Such facts go into `coverage`, `licences`,
`parent`, `lifecycle` or `incidents`, with their source.

When the repository holds a snapshot of a regulator's register
(`data/registers/`), the snapshot constrains the licence types it lists. A
numbered licence of such a type, claimed for that regulator, must appear in
a snapshot with the same number, country and type, under the same holder
name (compared without case or surrounding spaces), and its source must be
that snapshot.

Conflicting observations are kept side by side rather than overwritten. A
value older than six months is to be flagged as stale on the site (not
implemented yet).

A provider missing from an official register is described as "not found in
register X as of YYYY-MM-DD". The directory never states that a provider is
illegal or unlicensed.

## Consequences

- Data entry is slower; trust is higher.
- Low-confidence values are to be shown as estimates, never as facts (not
  implemented yet).
