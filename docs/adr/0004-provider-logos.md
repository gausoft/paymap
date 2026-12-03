# 0004. Provider logos from the provider's own website

Date: 2026-11-19
Status: accepted

## Context

People recognise a logo faster than a colour badge with an initial. Asking
each owner for permission first would leave most cards without a logo.

## Decision

A provider logo may be published when:

- it is downloaded from a domain of the provider (website, web app, press kit,
  official CDN) or from the provider's own verified social media page, never
  from a third-party logo site;
- `data/reference/logos.json` records the exact download URL and the date. For
  a social media page, whose file links expire, it records the page address;
- it is shown only to identify the provider, unchanged apart from format
  conversion and the removal of editor metadata;
- it is removed on request of its owner, with no discussion.

Two variants exist: `mark`, the square symbol shown in place of the letter
badge, and `wordmark`, the full logo with the name. A draft keeps the letter
badge until a file meets these rules. Since 2026-12-03, a sheet cannot be
verified without its `mark`; a removal request on a verified sheet therefore
also calls for a decision on that sheet.

The same rules apply to the logos of payment brands (such as a mobile money
wallet or a card network), taken from the brand's or its operator's website and
listed in `data/reference/brand-logos.json`, and of payment methods that are
products, listed in `data/reference/method-logos.json`.

Logo files live in `public/logos/`, outside `data/`. They belong to their
owners and are not covered by the data or code licences.

## Consequences

- The build fails when a verified provider has no `mark`, when an entry points to a missing file, an unknown provider
  or brand, or a file not named as its entry implies, and when a logo file has
  no entry.
- That the URL is on a domain of the provider is checked in review, not by the
  build: providers serve logos from CDNs the build cannot tell apart.
- A logo found elsewhere is not published until it is found again on a
  provider domain or official page.
- A social media page counts as the provider's own only when the provider's
  website links to it, or the page links back to that website.
- Takedown requests go through the correction form, like any other fix.
