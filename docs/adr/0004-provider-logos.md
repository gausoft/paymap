# 0004. Provider logos from the provider's own website

Date: 2026-11-19
Status: accepted

## Context

Until now a provider was shown with a colour badge and its initial, and a logo
needed the provider's written permission. In a directory of about a hundred
providers, people recognise a logo faster than a letter, and asking each
provider first would leave almost every card with a letter for a long time.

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
badge, and `wordmark`, the full logo with the name. The letter badge stays the
default when no file meets these rules.

Logo files live in `public/logos/`, outside `data/`. They belong to their
owners and are not covered by the data or code licences.

## Consequences

- The build fails when an entry points to a missing file, an unknown provider
  or a file not named `logos/<provider>-<variant>.<ext>`, and when a file in
  `public/logos/` has no entry.
- That the URL is on a domain of the provider is checked in review, not by the
  build: providers serve logos from CDNs the build cannot tell apart.
- A logo found only in a third-party pack or a private project is not
  published until it is found again on a provider domain or official page.
- A social media page counts as the provider's own only when the provider's
  website links to it, or the page links back to that website.
- Takedown requests go through the correction form, like any other fix.
