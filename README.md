<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/wordmark-dark.svg">
    <img src=".github/assets/wordmark-light.svg" width="260" alt="Paymap">
  </picture>
</p>

<p align="center">
  <strong>Ways to get paid online in Africa, mapped and sourced.</strong><br>
  An open directory of payment providers: who can collect your customers' money, where, on what terms and at what price.
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gausoft/paymap/ci.yml?branch=main&label=checks" alt="Checks"></a>
  <a href="data/LICENSE"><img src="https://img.shields.io/badge/data-CC%20BY--SA%204.0-F2B33D" alt="Data: CC BY-SA 4.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-F2B33D" alt="Code: MIT"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-5FC7BE" alt="Contributions welcome"></a>
</p>

<p align="center">
  <a href="https://paymap.africa"><strong>paymap.africa</strong></a>
</p>

<p align="center">
  <a href="#why-paymap">Why</a>
  &nbsp;·&nbsp;
  <a href="#whats-inside">What's inside</a>
  &nbsp;·&nbsp;
  <a href="#contribute-in-5-minutes">Contribute</a>
  &nbsp;·&nbsp;
  <a href="#how-a-fact-gets-published">How it works</a>
  &nbsp;·&nbsp;
  <a href="ROADMAP.md">Roadmap</a>
  &nbsp;·&nbsp;
  <strong>English</strong> | <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img src=".github/assets/banner.png" width="900" alt="Paymap: ways to get paid online in Africa, mapped and sourced. 99 providers tracked, 19 verified, 0 paid rankings.">
</p>

## Why Paymap?

Choosing a payment provider in Africa means piecing together pricing pages,
PDF registers, forum threads and word of mouth. Comparisons that exist rarely
say where a number comes from, or when it was true.

Paymap does three things, and only these:

- **Maps the ways to collect money online.** The goal is to list them all:
  aggregators, mobile money
  operator APIs, wallets, orchestrators, merchant-of-record platforms, banks
  and switches. For developers who integrate an API, and for sellers who do
  not code.
- **Sources every fact.** Each fee, country, licence or developer feature
  links to the page it comes from, with the date it was checked. No source,
  no value.
- **Describes, never ranks for money.** Nobody pays to be listed higher. A
  sponsored placement, if any, is labelled and never changes an order or a
  score.

## What's inside

| Content | Details |
|---|---|
| **Provider records** | One file, or one folder of themed files, per provider in [`data/providers`](data/providers). Only verified records go live |
| **Official registers** | BCEAO / UMOA lists of licensed payment and e-money institutions, taken from the official PDFs |
| **Reference lists** | Countries, currencies, regulators and payment brands |
| **Strict checks** | A fact without a source, with its address and date, is rejected |

Providers are grouped in seven families: payment aggregators, wallets and
neobanks with a merchant offer, mobile money operator APIs, interbank
switches, acquiring banks and card processors, orchestrators, and
merchant-of-record platforms. A provider can belong to several.

### The transparency index

Six things a provider can publish and anyone can check: **public docs, self-serve
test mode, signed notifications, official SDKs, public pricing, a status
page**. The index measures transparency, not quality.

<p align="center">
  <img src=".github/assets/transparency-index.png" width="820" alt="Transparency section of a provider page: each of the six points with its value, its source and the date it was checked">
  <br><em>The transparency section of a verified provider page. Every line carries its source and its date.</em>
</p>

## Contribute in 5 minutes

No code needed. Pick one:

| | You want to | |
|---|---|---|
| ➕ | Add a provider that is missing, yours included | [**Suggest a provider**](../../issues/new?template=new-provider.yml) |
| ✏️ | Fix a fee, a country or a licence | [**Report outdated information**](../../issues/new?template=correction.yml) |
| 💬 | Tell how it went with a provider (not published yet) | [**Share your experience**](../../issues/new?template=experience.yml) |
| ✅ | Check a draft against official pages | [**Pick a good first issue**](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) |

The rules for sources and wording fit on one page:
[CONTRIBUTING.md](CONTRIBUTING.md).

## How a fact gets published

<p align="center">
  <img src=".github/assets/publish-flow.png" width="900" alt="How a fact gets published: 1. someone proposes a provider or a fee through a form, 2. automatic checks of format, source and date, 3. a maintainer reads the source and compares it with the proposed value. If it matches, the value is published with its source and date. If not, it is discussed in the issue, corrected, and goes back to step 1.">
</p>

Nothing is published automatically. Every value on the site is a reviewed,
merged change in this repository, so its whole history is public.

Experience reports will be published apart from the facts, once their format
is settled.

## Status

**Early, built in public.** [paymap.africa](https://paymap.africa) is live in
English and French. It shows verified providers only, and more are added as
they are checked. See the [roadmap](ROADMAP.md).

## Run it locally

Requires Node.js 22 or later.

```bash
git clone https://github.com/gausoft/paymap.git
cd paymap
npm install
npm run verify   # type check, data validation, layout check, tests, build
npm run dev      # local site on http://localhost:4321
```

Layout and data model: [docs/architecture.md](docs/architecture.md).
Decisions: [docs/adr](docs/adr). Working with an AI agent? Start with
[AGENTS.md](AGENTS.md).

## Contributors

<a href="https://github.com/gausoft/paymap/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=gausoft/paymap" alt="Contributors">
</a>

Contributions sent through a form are credited as co-authors of the change
they lead to, which links back to the issue.

## Licence

- **Data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Reuse it freely, credit
  Paymap, share your improvements under the same licence.
- **Downloads**: verified records as [JSON](https://paymap.africa/data/providers.json),
  coverage as [CSV](https://paymap.africa/data/coverage.csv).
- **Code**: [MIT](LICENSE).

Provider names and logos belong to their owners. Logo files (`public/logos/`)
are not covered by these licences and are removed on request.
