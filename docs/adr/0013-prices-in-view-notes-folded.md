# 0013. Prices and delays in view, notes folded

Date: 2026-12-21
Status: accepted

Changes the display rules of ADR 0011 for notes, amount bands and prices by
processor. The rule for uniform fees stays.

## Context

Sheets repeated long notes above and inside the cards. A visitor had to read
sentences to find a price or a delay, a schedule of seventeen bands made one
card ten times taller than its neighbours, and prices that depend on a gateway
were shown as a range no page publishes.

## Decision

**Notes fold.** Coverage, fees and settlement delays show their notes behind
one control, `Notes (3)`, with their number. Each note names what it is about:
flags, payment methods, or the delay it explains. Nothing is dropped.

What stays in view, because the price is wrong without it:

- payer, VAT and card origin;
- who a restricted rate is for (in person, merchant app, some merchants);
- "from" and "about";
- that all or part of the rates of a card were read from a merchant account;
- a note that alone tells two prices of the same method apart;
- the note of a uniform rate, which is part of the price.

**Schedules by amount fold.** One line per method: the lowest percentage
("From 1 %"), the span of fixed fees ("10 to 50 XOF"), or "By amount" when bands
mix both. The bands open as a table. They are data (`band`), never a sentence.

**One mobile money price names its operators.** When a provider publishes one
mobile money price for a country, the card shows it for each operator the
provider lists there, and a note says so. The data keeps the price as published.
A lowest price stays on one line: it is not the price of each operator.

**Prices by processor.** When the price depends on the company that processes
the payment and not on the country, there is one card per processor, with its
full price, then its methods with the exact countries each one holds in. No range
is computed, and no pair of method and country is suggested that the source does
not give.

**Delays lead with the figure.** Each delay is drawn as a figure and its unit,
then the account, the trigger and "with conditions" as short tags. When two delays
share all of these, their notes stay beside the figures.

**Families of methods are not named in the coverage table.** The order still
follows them (cards, operators, wallets); the logo says the rest.

## Consequences

- A sheet cannot hide a condition in a note by accident: a test checks that
  every fee note of every published sheet is still on the page.
- `src/lib/fee-view.ts` decides what folds. The model of `fee-sheet.ts` is
  unchanged for its other readers.
