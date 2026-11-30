<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/wordmark-dark.svg">
    <img src=".github/assets/wordmark-light.svg" width="260" alt="Paymap">
  </picture>
</p>

<p align="center">
  <strong>Every way to get paid online in Africa, compared and sourced.</strong><br>
  An open directory of payment providers: who can collect your customers' money, where, on what terms and at what price.
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/gausoft/paymap/ci.yml?branch=main&label=checks" alt="Checks"></a>
  <a href="data/providers"><img src="https://img.shields.io/badge/providers-95-0E6B66" alt="95 providers"></a>
  <a href="data/reference/countries.json"><img src="https://img.shields.io/badge/countries-54-0E6B66" alt="54 countries"></a>
  <a href="data/LICENSE"><img src="https://img.shields.io/badge/data-CC%20BY--SA%204.0-F2B33D" alt="Data: CC BY-SA 4.0"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/code-MIT-F2B33D" alt="Code: MIT"></a>
</p>

<p align="center">
  <a href="https://github.com/gausoft/paymap/issues?q=is%3Aopen+label%3A%22good+first+issue%22"><img src="https://img.shields.io/github/issues/gausoft/paymap/good%20first%20issue?label=good%20first%20issues&color=5FC7BE" alt="Good first issues"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-5FC7BE" alt="Contributions welcome"></a>
  <a href="#status"><img src="https://img.shields.io/badge/status-built%20in%20public-0A3B39" alt="Status: built in public"></a>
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
  <img src=".github/assets/banner.png" width="900" alt="Paymap: every way to get paid online in Africa, compared and sourced. 95 providers, 54 countries, 32 licences, 0 paid rankings.">
</p>

## Why Paymap?

Choosing a payment provider in Africa means piecing together pricing pages,
PDF registers, forum threads and word of mouth. Comparisons that exist rarely
say where a number comes from, or when it was true.

Paymap does three things, and only these:

- **Lists every way to collect money online.** Aggregators, mobile money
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

| | What | Details |
|---|---|---|
| 🧾 | **95 provider records** | One file per provider in [`data/providers`](data/providers), 6 verified and live on [paymap.africa](https://paymap.africa), the others in draft until checked |
| 🏛️ | **Official registers** | The BCEAO / UMOA lists of licensed payment and e-money institutions, extracted from the official PDFs |
| 🌍 | **Reference lists** | 54 countries, 46 currencies, 14 regulators, 31 payment brands |
| 🔍 | **A strict schema** | Every value points to a source with a URL and a date, or the checks fail |

Providers by family (a provider can belong to several):

| Family | Records |
|---|---:|
| Payment aggregators | 63 |
| Wallets and neobanks with a merchant offer | 15 |
| Interbank switches | 7 |
| Acquiring banks and card processors | 7 |
| Mobile money operator APIs | 6 |
| Orchestrators | 5 |
| Merchant-of-record platforms | 5 |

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
| 💬 | Tell how it went with a provider | [**Share your experience**](../../issues/new?template=experience.yml) |
| ✅ | Check a draft against official pages | [**Pick a good first issue**](../../issues?q=is%3Aopen+label%3A%22good+first+issue%22) |

The rules for sources and wording fit on one page:
[CONTRIBUTING.md](CONTRIBUTING.md).

## How a fact gets published

```mermaid
flowchart LR
  A["Someone proposes<br/>a provider, a fee, an experience"] --> B["Automatic checks<br/>format, source, date"]
  B --> C["A maintainer<br/>reads the source"]
  C -->|"matches"| D["Published<br/>with its source and date"]
  C -->|"does not match"| E["Discussed<br/>in the issue"]
  E --> A
```

Nothing is published automatically. Every value on the site is a reviewed,
merged change in this repository, so its whole history is public.

## Status

**Early, built in public.** [paymap.africa](https://paymap.africa) is live in
English and French with the first 6 verified providers. The other records are
drafts, and each one checked goes online. See the [roadmap](ROADMAP.md).

## Run it locally

Requires Node.js 22 or later.

```bash
git clone https://github.com/gausoft/paymap.git
cd paymap
npm install
npm run verify   # type check, data validation, tests, build
npm run dev      # local site on http://localhost:4321
```

Layout and data model: [docs/architecture.md](docs/architecture.md).
Decisions: [docs/adr](docs/adr). Working with an AI agent? Start with
[AGENTS.md](AGENTS.md).

## Contributors

<a href="https://github.com/gausoft/paymap/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=gausoft/paymap" alt="Contributors">
</a>

Every merged contribution is credited here and in the history of the value it
changed.

## Licence

- **Data** (`data/`): [CC BY-SA 4.0](data/LICENSE). Reuse it freely, credit
  Paymap, share your improvements under the same licence.
- **Code**: [MIT](LICENSE).

Provider names and logos belong to their owners. Logo files (`public/logos/`)
are not covered by these licences and are removed on request.
