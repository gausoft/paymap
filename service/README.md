# Contributions service

Receives the guided forms (ADR 0003). It checks each contribution, keeps it
for a maintainer and erases e-mails and proofs of use 30 days after a decision,
180 days after they came at most. It never publishes anything, and the site works without it.

The maintainer reads, corrects and decides in the review space, behind
Cloudflare Access. The service checks the Access token again by itself, and
admits one e-mail. Sending to check opens a public issue, without the e-mail.

No personal data enters this repository. Secrets are set at deployment.

## Run it locally

```
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build
cp -R service/assets/review dist/review
npx wrangler@4 d1 migrations apply paymap-local --local -c service/wrangler.local.jsonc
npx wrangler@4 dev -c service/wrangler.local.jsonc --port 4399
```

The forms are on `localhost:4399`, the review space on
`review.localhost:4399`. The local entry, `worker.local.ts`, opens it without
Access and invents issues: never deploy it.

The key above is Turnstile's public test key. A build without a key shows the
forms but cannot send them, so a deployed build always sets it.

The service checks answers with the same rules as the forms. When a rule or a
list changes, deploy the service first, then the site.

A migration that changes the table (such as `0002`, which lets it keep
experiences) is applied to the database before the service that needs it is
deployed, and it is applied once. Export the database first. Once an experience
has been received, a service older than `0002` can no longer list the
contributions: fix forward instead of rolling back.

## Before deploying

Create the Access application for `review.paymap.africa` first, then fill
`ACCESS_TEAM` (`https://<team>.cloudflareaccess.com`, no final slash) and
`ACCESS_AUD` in `wrangler.production.jsonc`, an unversioned copy of
`wrangler.jsonc` that also names the database. Always deploy with that copy. Secrets: `TURNSTILE_SECRET`, `SENDER_KEY`,
`REVIEWER` (the admitted e-mail) and `GITHUB_TOKEN` (issues of this repository).
