# Architecture

Status: living document. Settled decisions are in `adr/`.

## Overview

```
data/
  providers/<slug>.json   a small sheet in one file, every claim sourced
  providers/<slug>/        a large sheet, one file per theme (see ADR 0007)
  reference/              countries, places, currencies, regulators, payment brands
  glossary/               terms of the glossary page, one file per section
  registers/              official registers, extracted from the source PDF
  LICENSE                 CC BY-SA 4.0
src/
  schema/                 zod schemas: the single definition of valid data
  lib/                    loading and cross-file checks
  search/                 site search: declarations, index, query reading, window
  pages/                  static site
scripts/validate-data.ts  runs every check, used by CI
tests/                    vitest
.github/                  issue forms, pull request template, CI
```

The site is a static build of `data/`. Only `verified` records are published;
drafts stay in the repository until a maintainer checks them.

## Search

The search window runs in the browser on one JSON file per language, built
from the same data as the pages. To make something a sheet states searchable,
add an entry to `src/search/features.ts`: its words, its section and a test on
the record. Languages of official SDKs, currencies and regulators are read from
the records and need no declaration.

A method or a currency is matched in the country it is stated for. Unknown is
never a yes, and "without X" is not answered: a silent sheet states nothing.
`reference/places.json` holds other names of a country (cities, acronyms). It
only helps a search understand a word; it asserts nothing about a provider.

## How a contribution becomes a published fact

1. Someone opens an issue form (new provider, correction, experience), or a
   pull request.
2. A maintainer checks each source and turns the issue into a pull request.
3. CI runs `npm run verify`: type check, schema and cross-file checks, tests,
   build.
4. The maintainer merges. The site rebuilds from `main`.

A private service for contributions without a GitHub account will sit in
front of step 1 (ADR 0003). It never publishes anything itself.

## Provider families

A provider belongs to one or more families:

| Code | Family |
|---|---|
| `switch` | Interbank switches and schemes |
| `acquirer` | Acquiring banks and card processors |
| `operator_api` | Direct mobile money operator APIs |
| `wallet` | Wallets and neobanks with a merchant offer |
| `aggregator` | One API for several payment methods |
| `orchestrator` | Routes payments between several providers without holding the merchant's funds |
| `merchant_of_record` | Platforms that sell on the merchant's behalf |

## Data model

- **provider**: identity, families, website, headquarters, lifecycle (omitted
  when active), parent company, editorial summary, dated
  notice (a sourced warning at the top of the sheet).
- **sources**: a map of named sources (URL, kind, observation date, optional
  archive and confidence). Every claim points to one by its key.
- **coverage**: per country, whether a local merchant can open an account,
  collection, payout, payment methods, currencies.
- **capabilities**: features beyond collection and payout (refunds, reversal
  of a payout), with their time limit when the source gives one.
- **licences** and **not_found_in**: what a register lists, and where a
  provider was looked for and not found, with the date.
- **fees**: one row per country, method and direction, with percent, fixed
  amount, cap, minimum, tiers, VAT, payer, plan. A rate a standard
  online payment does not pay is marked `restricted_to` (`in_person`,
  `merchant_app`, `segment`) and left out of the home fee card. So is a rate
  the source gives only as a floor ("from X%"), marked `starting_rate`. A rate read from a merchant account cites an
  `integrator_evidence` source; its note then heads the country card, apart
  from the published rates. A rate the source calls approximate is marked
  `approximate`; `plan_is_processor` says that `plan` names the company that
  processes the payment, which lets the sheet compare them country by country.
  When a provider publishes no fee table but says
  where its fees are found, `integration.pricing_route` records it.
- **settlements**: how long collected money takes to reach the merchant, per
  destination (mobile money, bank account) and country when the source names
  one, automatic or on request. An instant delay that holds only under a
  condition, or that another page contradicts, is marked `conditional`. One entry per statement: a provider whose
  pages disagree keeps both.
- **integration**: public docs, test mode, webhook signature, official SDKs,
  public pricing, status page.
- **onboarding**: individuals allowed, documents, delay, deposit.
- **operations**: whether collected money lands on a balance the merchant
  withdraws from, amount limits per payment, recurring payments, e-commerce plugins, what a payout needs, activities
  the terms refuse.
- **incidents**: dated and sourced outages, breaches, sanctions.

## Glossary

One file per section in `data/glossary/`, in English and French side by side.
A definition is editorial, but one that states facts about a named
institution or standard gives its `sources`. A term's `id` is its public
anchor: it never changes. Search reads names in both languages, `keywords`,
then definitions.

## Transparency index

Six points a provider can publish: public docs, self-serve test mode, signed
notifications, official SDKs, public pricing, status page. Each point is
read from the sourced `integration` fields. It measures transparency, not
quality.

Experience reviews will be published apart from the facts, dated,
attributed and backed by a proof of use. Their format is not settled yet.

## Non-goals

- Integration specs (endpoints, payloads, code samples).
- A payment API or a routing service.
- Accounts for readers.
