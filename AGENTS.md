# AGENTS.md

Instructions for AI agents and human contributors working in this repository.
Read this file completely before your first change.

**All work in this repository is in English.** Code, data, identifiers,
comments, documentation, commit messages, branch names, issue titles. No
exceptions.

---

## 1. What this repository is

An open, evidence-based directory of payment providers in Africa: payment
aggregators, direct mobile money operator APIs, wallets, orchestrators,
merchant-of-record platforms, acquiring banks and interbank switches.

It helps people **choose** a provider (coverage, fees, onboarding, developer
experience) and publishes a **transparency index**: what each provider makes
public and verifiable. It measures transparency, not quality.

**Current phase: `verification`.** Records start as drafts. Only `verified`
records are published on the site. See `ROADMAP.md`.

---

## 2. The defining rule

> **No value without a source.**

Every fact in `data/` points to a source with a URL, a kind and an
observation date; the confidence follows from the kind unless overridden.
A value without a source fails CI. A provider missing from an
official register is "not found in register X as of YYYY-MM-DD", never
"illegal" or "unlicensed".

Editorial fields are limited to `name`, `website`, `integration.docs_url`,
`families` and `summary`. A summary must not assert a fact absent from the
sourced fields of the record (country lists, acquisitions, owners, licences,
sanctions, founding dates, counts). Put the fact in a sourced field instead,
or leave it out.

See `docs/adr/0002-every-value-is-sourced.md`.

---

## 3. Read before you write

| File | Why |
|---|---|
| `docs/architecture.md` | Structure, data model outline, non-goals |
| `docs/adr/` | Decisions, numbered, never edited after acceptance |
| `CONTRIBUTING.md` | Sources, wording rules, how a draft becomes verified |

---

## 4. Constraints

- **Git is the database for published data.** Data lives in versioned
  files. See `docs/adr/0001-git-as-the-database.md`. Personal data (e-mails,
  proofs of use) never enters this repository; it belongs to a separate
  private service (`docs/adr/0003-private-service-for-personal-data.md`).
- **Static output.** The site builds to plain HTML and runs on any static
  host. No platform-specific adapter or package.
- **Drafts are never published.** The site shows `verified` records only.
- **Maintainer review.** Nothing is published without a merged pull request.
  Contributions arriving through issue forms are turned into pull requests,
  never merged automatically. Each such commit carries a `Co-authored-by`
  trailer for the issue author and links the issue.
- **Neutrality.** Ratings and reviews cannot be bought. Sponsored placements,
  if any, are always labelled and never change a rating or an order.
- **Facts, not opinions, in data.** Reviews are opinions and are stored
  separately, attributed, dated and backed by evidence of a real integration.
- **Texts carry their languages.** In a verified sheet, every text the site shows
  (summary, notes, fee plans, documents) is written where it is used as
  `{ "en": "...", "fr": "..." }`, `en` first, never as a plain string. Drafts keep
  plain text. A verified sheet is a folder (a single-file sheet is refused). `en` first
  is the writing convention; `npm run format:data` keeps key order. Fee files are named after their country in lowercase (`fees/ci.json`).
  `npm run verify` checks it. See `docs/adr/0010-languages-in-the-row.md`.
- **Logos are trademarks.** A logo is added only from a domain or an official
  social media page of the provider, with its URL and date in
  `data/reference/logos.json`, and removed on request. A verified sheet needs
  its `mark` logo; drafts may keep the letter badge. See
  `docs/adr/0004-provider-logos.md` and
  `docs/adr/0005-verified-sheets-need-a-logo.md`.

---

## 5. Git

- Never commit to `main` directly. One branch per change, then a pull request.
- Conventional commits: `feat:`, `fix:`, `data:`, `docs:`, `chore:`, `test:`.
- Subject in the imperative, 60 characters max. Body optional, 3 lines max.
- Never `git add -A` or `git add .`. Name the paths.
