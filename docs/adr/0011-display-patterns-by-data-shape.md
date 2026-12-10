# 0011. A sheet is displayed by the shape of its data

Date: 2026-12-10
Status: accepted

## Context

A fee table has one row per country and way to pay. When the provider charges
the same rate everywhere (96 rows, all at 15 %, all paid by the merchant), the
cards by country repeat one fact 96 times and hide it. When the rates differ,
those same cards are the information. A sheet also said the same note on many
lines, which buried the lines that had something of their own to say.

The layout must follow from the data, not from a choice made sheet by sheet.

## Decision

**Fees, per direction (collection, payout...).** A direction is uniform when
every one of its fees has the same rate, fixed amount, cap, floor, band, payer,
VAT flag, plan and note, no fee names a card origin, it concerns at least two
countries, and the sheet holds no private rate (a rate read from a merchant
account, which has to say where it comes from, line by line). The rule lives in
`src/lib/fee-uniform.ts` and nowhere else.

- Uniform: the rate once in large type, what the provider says about it once,
  then each method with its countries as flags (name on hover, focus and touch).
  A method never shows only a count: the reader sees which countries.
- Anything else: the cards by country then by method, unchanged.

The two cases are decided for each direction on its own: a provider can be
uniform for payouts and detailed for collection.

**Notes said once.** In coverage, fees and settlement delays, a note word for
word the same on several lines is said once, and still says whom it concerns.

- Fees: a note found on lines of several countries goes above the cards, with
  the methods and countries it concerns (or "all countries listed"). A note
  repeated inside one country is said once above the lines it covers, which are
  placed side by side in the order of their first appearance. Payer, VAT and
  card origin stay on their lines: they are not the sheet's own words.
- Coverage: a note found on several entries closes with the countries it
  concerns, or "applies to all countries listed".
- Settlement delays: the same, naming the rows.
- A line with its own note keeps it.

**Licences.** Each register consulted is one row: the result ("Not found"), the
regulator, the zone, the check date and the register named by its title, never
by the name of its file. "A provider can operate through a licensed partner."
is said once.

## Schema, in words

```
direction ──┬─ same rate on every line, 2+ countries, no private rate
            │       └─ one rate, one phrase, then: method ── its flags
            └─ otherwise
                    └─ one card per country ── one line per method

note ──┬─ on lines of several countries ── above the cards, with who it concerns
       ├─ on several lines of one country ── once above those lines, together
       └─ on one line, or different on each ── stays on its line
```

## Consequences

- Rules are about the shape of the data, so a new sheet gets the right layout
  without a flag: correcting one rate in a uniform sheet turns it into cards
  with no other change.
- A sheet one line away from uniform stays in cards. That is the intended
  behaviour: whatever differs is the information.
- A single country with several methods at one rate stays a card, which already
  says it once.
- Detailed sheets that repeat no note render exactly as before; a test keeps the
  model of two of them equal to the reference.
