# Paymap

**Every way to get paid online in Africa, compared and sourced.**

Paymap is an open directory of the services that let a business in Africa
accept payments online: payment aggregators, mobile money operator APIs,
wallets, orchestrators, merchant-of-record platforms, acquiring banks and
interbank switches.

It answers one question, country by country: **who can collect my customers'
money, on what terms, and at what price?** Every fact links to its source and
its date. Nobody can pay to be ranked.

> **Status: early, built in public.** The data model and the first 93 provider
> records are here. They stay drafts until a maintainer checks each value
> against its source. The website is being built in the open.

## What is here today

| | |
|---|---|
| **93 provider records** | Aggregators, operator APIs, wallets, switches, merchant-of-record platforms, all in draft |
| **A strict schema** | Every value points to a source with a URL and an observation date, or the build fails |
| **Official registers** | The BCEAO / UMOA list of licensed payment and e-money institutions, extracted from the official PDF |
| **Reference lists** | Countries, currencies, regulators, payment brands |

## How you can help, in 5 minutes

You do not need to write code. Pick one:

1. **[Suggest a provider](../../issues/new?template=new-provider.yml)** that is missing.
2. **[Report outdated information](../../issues/new?template=correction.yml)**: a fee, a country, a licence. Paste the link to the official page.
3. **[Share your experience](../../issues/new?template=experience.yml)** if you have used or integrated a provider: account opening, fees, support, payouts.
4. **Verify a draft**: take an issue labelled [`good first issue`](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22), check the values against the official pages, and say what you found.

A maintainer reviews every contribution before it is published.
Details in [CONTRIBUTING.md](CONTRIBUTING.md).

## Principles

- **No value without a source.** A missing source is a failing build.
- **Describe, never judge.** "Not found in the BCEAO register as of
  2026-08-31", never "unlicensed".
- **The transparency index measures what a provider publishes**, not how good
  it is: public docs, free test mode, signed notifications, official SDKs,
  public pricing, status page.
- **Ratings are never for sale.** A sponsored placement, if any, is labelled
  and never changes an order or a score.

## Roadmap

See [ROADMAP.md](ROADMAP.md). In short: verified records first, then the
website, then contributions without a GitHub account, then open data exports.

## Run it locally

Requires Node.js 22 or later.

```bash
npm install
npm run verify   # type check, data validation, tests, build
npm run dev      # local site
```

## Licence

- **Data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Reuse it freely, credit
  Paymap, and share your improvements under the same licence.
- **Code**: [MIT](LICENSE).
