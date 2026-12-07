# 0009. A fee row may stand for several countries and ways to pay

Date: 2026-12-08
Status: accepted

## Context

A fee table has one row per country and way to pay, so a provider that charges
15% everywhere had 96 identical rows differing only by country and method.
Fee files were the longest of every sheet, and a rate change meant editing the
same number dozens of times.

## Decision

A row of a sheet's fees may hold `countries` (a list) in place of `country`,
and `methods` (a list) in place of `method`. It stands for every combination,
countries first. The loader spells the rules out before the schema checks them,
so the site, the open data and the schema still see one row per country and
way to pay. A rule holding both `country` and `countries` (or `method` and
`methods`), or an empty list, is reported by `npm run validate`.

Rules are explicit: a combination that does not exist needs its own rule.
Nothing is guessed or excepted.

## Consequences

- A rule keeps the order of the rows it replaces, so pages and open data do not
  change. Only consecutive rows that share every value but country and way to
  pay are grouped: the 827 rows of the verified sheets became 622 rules, and a
  sheet that charges one rate everywhere (96 rows) became 26.
- A rate change is made once.
- Errors point at the rule; the schema's messages on spelled-out rows use the
  position after spelling out.
