# Contributing to Paymap

Thank you for helping. Paymap is only as good as its sources, so the rules
below are about one thing: **every published fact can be checked by anyone.**

## Three ways in, no code needed

| You want to | Use |
|---|---|
| Add a missing provider, yours included | [Suggest a provider](../../issues/new?template=new-provider.yml) |
| Fix a fee, a country, a licence | [Report outdated information](../../issues/new?template=correction.yml) |
| Tell how it went with a provider (not published yet) | [Share your experience](../../issues/new?template=experience.yml) |

Each form takes a few minutes. A maintainer reads it, checks the source and
turns it into a change to the data. That change links to your issue and lists
you as a co-author.

## List your own service

You build or run a payment service? You are welcome.

1. Fill in [Suggest a provider](../../issues/new?template=new-provider.yml) and
   say that you are linked to the service. If it already has a draft in
   [`data/providers`](data/providers), use
   [Report outdated information](../../issues/new?template=correction.yml).
2. Link your official pages: pricing, countries, documentation, terms.
3. A maintainer checks each value. The record goes online once verified.

Listing is free, and the same rules apply to everyone. The forms need a GitHub
account. You can answer in English or French.

## Fill in a draft

Records start as drafts and only verified ones appear on the site. A draft
becomes **verified** once each value has been checked against the page it
cites and it has the provider's logo (see "Writing rules"). Filling in drafts is the most useful thing you can do right now.

1. Pick an issue labelled `good first issue` and say you are on it.
2. Collect what the issue lists (countries, fees, account opening, developer
   tools) from the provider's official pages.
3. For each value, note the exact link and the date you checked it. "Not found
   on the pricing page on 2026-12-01" is a useful answer too.
4. Comment on the issue with what you found. No code needed: a maintainer turns
   it into a change. Developers can edit `data/providers/<slug>.json`, or the files of the folder `data/providers/<slug>/` for a large or verified sheet (its texts are written in English and French, see below; long fee tables are one file per country in `fees/`, named in lowercase as `fees/ci.json`, see `docs/adr/0009-fees-by-country.md`), and open
   a pull request instead.

## What counts as a source

From strongest to weakest:

1. **A regulator's register** (BCEAO, CBN, Bank of Ghana, CBK...).
2. **The provider's official pages or docs** (pricing page, terms, API docs).
3. **Press or public statements** from the provider.
4. **Evidence from an integrator** (a screenshot, an invoice), redacted.
5. **A third party** (blog, comparison site). Accepted, always flagged as such.

Always give the exact URL and the date you looked at it. An archived copy
(web.archive.org) is a plus.

A source is the page a person reads, never a machine file: no `.md`, `.txt`, `.json`, `.xml`, `.yaml`, `.csv`, no `llms`, `openapi` or `swagger` path, no `api.` host (PDFs are fine).
`npm run verify` refuses such a link, in a source or in any other link of a sheet.

## Writing rules

- **Describe, never judge.** No "best", "good", "bad", "reliable", "scam".
- **An absence is not a fault.** Write "not found in the BCEAO register as of
  2026-08-31", never "unlicensed" or "illegal".
- **A summary states nothing that is not in a sourced field.**
- **Logos are trademarks.** A logo comes from the provider's own website,
  press kit or official social media page, with the exact URL and date, never
  from a third-party logo site. Owners can have it removed at any time.

## Texts of a verified sheet

In a verified sheet, every text the site shows (summary, notes, fee plans,
documents, refused activities) is written where it is used, in English and French,
as an object with `en` first. A fee row of `fees/ci.json`:

```json
{
  "country": "CI",
  "method": { "kind": "mobile_money", "brand": "orange-money" },
  "direction": "collection",
  "percent": 1.5,
  "source": "pricing",
  "note": {
    "en": "Listed as 'Mobile money'. The page states the rate without taxes.",
    "fr": "Listé comme « Mobile money ». La page indique le tarif hors taxes."
  }
}
```

A list of texts is a list of such objects. Never write a plain string where a text is
shown: `npm run verify` refuses it, and an object without `en` or without `fr`.
A verified sheet is a folder (`data/providers/<slug>/`); a verified sheet written as one
file is refused. Write `en` before `fr` (a convention: `npm run format:data` keeps the
order you wrote).
Reword the English and the French text together, in the same object. Drafts may keep
plain text, or an object with only `en`. A fee file is named after its country in lowercase (`ci.json`), and its
rows are for that country. See
[docs/adr/0010-languages-in-the-row.md](docs/adr/0010-languages-in-the-row.md).

## Glossary terms

Edit the section's file in [`data/glossary`](data/glossary), or add a file for
a new section. A term needs an `id`, an `icon` (or a provider `family`), an
English and a French text, and the date in `updated_at`. Write one or two plain
sentences, no jargon. Add `sources` when you state a fact about an institution
or a standard, and put other spellings people search for in `keywords`.

## Experience reviews

A review is an opinion, so it lives apart from the facts. Reviews are not shown
on the site yet; they will be once their format is settled. A review must come from
someone who actually used or integrated the provider, say when and for what,
and include a proof of use (a redacted screenshot, a production URL). Never
post API keys, customer data or personal phone numbers.

## For developers: pull requests

Use the Node.js version in [`.node-version`](.node-version).

```bash
npm install
npm run format:data   # rewrites provider sheets in the canonical layout (CI refuses any other)
npm run verify        # must pass before you open a pull request
```

- One change per pull request, on its own branch. Never commit to `main`.
- Conventional commits: `data:` for records, `feat:`, `fix:`, `docs:`,
  `chore:`, `test:`. Subject in the imperative, 60 characters max.
- Read [AGENTS.md](AGENTS.md) and [docs/architecture.md](docs/architecture.md)
  first. Decisions live in [docs/adr/](docs/adr/).
- CI runs the same checks on every pull request. A maintainer reviews and
  merges. Nothing is merged automatically.

## Neutrality

Ratings and reviews cannot be bought. Providers may correct their own record
with a source, like anyone else. Once reviews are published, they will be able
to reply to them publicly. They cannot remove a sourced fact or a review.

## Code of conduct

By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).
By contributing, you agree that your data contributions are published under
[CC BY-SA 4.0](data/LICENSE) and your code under the [MIT licence](LICENSE).
