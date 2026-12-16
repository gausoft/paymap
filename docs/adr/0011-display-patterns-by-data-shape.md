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
every one of its fees has the same percent, fixed amount and its currency,
floor, cap, amount band, "from" and "about" flags, restriction, payer, VAT flag,
plan, processor flag and note; no fee names a card origin; it concerns at least
two countries; and the sheet holds no private rate (a rate read from a merchant
account, which has to say where it comes from, line by line). Only the country,
the method and the source may differ. The rule lives in `src/lib/fee-uniform.ts`
and nowhere else, and a test per field fails if the field leaves the comparison.

- Uniform: the rate once in large type, what the provider says about it once,
  then each method with its countries as flags. A method never shows only a
  count. Each method is one control (a `details` row), not one stop per flag: it
  opens on the names of its countries, which a touch needs, and a screen reader
  reads them all from its label.
- Anything else: the cards by country then by method, unchanged.

The two cases are decided for each direction on its own: a provider can be
uniform for payouts and detailed for collection.

**Notes said once.** In coverage, fees and settlement delays, a note word for
word the same on several lines is said once, and still says whom it concerns.

- Fees: one pass, one statement per text in a direction, whether a country
  shares the note on every fee or only some lines carry it. A note found in
  several countries goes above the cards, with the methods and countries it
  concerns (or "all countries listed"). A note repeated inside one country is
  said once above the lines it covers, which are placed side by side in the
  order of their first appearance. Payer, VAT and card origin stay on their
  lines: they are not the sheet's own words.
- Guard: a note that qualifies a precise rate (an amount band, a floor, a cap,
  "from", "about", a restriction) never leaves its line, nor does the note of a
  country where one fee is precise. Only general notes are said once.
- Coverage: a note found on several entries closes with the countries it
  concerns, or "applies to all countries listed".
- Settlement delays: the same, naming the rows, except when another row has the
  same label with a different note or none: the label would then point at both,
  so those notes stay on their rows.
- A line with its own note keeps it.

**Licences.** Each register consulted is one row: the result ("Not found"), the
regulator, the zone, the check date and the register named by its title, never
by the name of its file. A page that is no register snapshot is named by what
its source says it is, then by its host, so two pages of one host stay apart.
"A provider can operate through a licensed partner." is said once, only when a
licence is held by a partner. A licence and a "Not found" for the same regulator
and country are shown as they are, in two separate rows: such a pair is a data
question for the sheet, not something the display explains.

## Schema, in words

```
direction ──┬─ same rate on every line, 2+ countries, no private rate
            │       └─ one rate, one phrase, then: method ── its flags
            └─ otherwise
                    └─ one card per country ── one line per method

note ──┬─ qualifies a precise rate ── stays on its line
       ├─ in several countries (whole card or some lines) ── above the cards, once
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
