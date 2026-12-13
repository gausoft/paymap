# Assistant service

Reads a visitor's sentence with a model and returns an intent and criteria
(ADR 0012). It writes no answer, keeps no message, and the site works
without it. It stores a keyed digest of the address and a session id for
rate limits, erased by a daily task.

## Run it locally

```
PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build
npx wrangler@4 d1 migrations apply paymap-assistant-local --local -c service/assistant/wrangler.local.jsonc
npx wrangler@4 dev -c service/assistant/wrangler.local.jsonc --port 4327
```

Open `/en?assistant=on`. The model binding is remote: each sentence counts
against the account's quota.

## Deploy

1. `wrangler d1 create paymap-assistant`, then put its id in
   `wrangler.production.jsonc`, an unversioned copy of `wrangler.jsonc`.
2. `wrangler d1 migrations apply paymap-assistant --remote` with that copy.
3. Secrets: `TURNSTILE_SECRET` (of the widget whose site key builds the site)
   and `SESSION_KEY` (any long random string).
4. `wrangler deploy` with that copy. Deploy the service before the site.

The floating button is shown to everyone. To close it again, build the site with
`PUBLIC_ASSISTANT=closed`: `?assistant=on` then shows it in one browser.
