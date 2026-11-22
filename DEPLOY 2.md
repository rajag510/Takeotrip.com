# Deploy Takeotrip

Vercel is the default host. Cloudflare Pages runs the same static build. Both call `src/lib/api.ts` for `/api/*`. Do not merge this branch to `main` from this file, and do not put secret values in git.

`npm run build` is the Vercel build. `npm run build:cloudflare` writes the same `dist` directory. `engines.node` is `22.x`. An open range such as `>=22` makes Vercel select the newest Node major.

`scripts/sync-platform-config.mjs` writes `vercel.json`, `public/_headers`, and `public/_redirects` from one list. Both build scripts run it.

The `artifacts/` directory is private. Publish `dist` only. `wrangler.toml` sets `pages_build_output_dir = "dist"`.

## Vercel

1. Import the GitHub repository. Production branch is `main` when you choose to ship. Preview deploys can track `redesign-2026`.
2. Framework preset: Astro. Build command: `npm run build`. Output directory: `dist`. `api/index.ts` is the function. Vercel compiles it, and the files it imports, to JavaScript and runs them as Node ESM. Those imports use a `.js` extension, and the visa country file uses a JSON import attribute, because Node will not resolve an extensionless path. `vercel.json` rewrites `/api/:path*` to that function and includes `src/lib/**` plus `src/data/visa/**` on it. `/api/visa/*` stays on that function. Cloudflare Pages still bundles `functions/api/[[path]].ts`.
3. Add the environment variable names below. `VERCEL=1` is set by Vercel. Do not set it yourself in local `.env`.
4. Cron in `vercel.json`: `GET /api/visa/retain` at 03:00 UTC, `GET /api/alerts-check` at 04:00 UTC. Set `CRON_SECRET`. Vercel sends `Authorization: Bearer` with that value. A manual call can send `x-cron-secret` instead.
5. Request bodies on Vercel are limited to about 4.5 MB. Visa uploads are checked at 5 MB in code, so a file near that cap can fail at the platform before the checker runs.

## Cloudflare Pages

1. Create a Pages project from the same repository. Build command: `npm run build:cloudflare`. Output directory: `dist`.
2. `wrangler.toml` sets `pages_build_output_dir = "dist"` and `nodejs_compat`. Pages Functions live in `functions/`. `functions/api/[[path]].ts` receives every `/api/*` URL, including visa subroutes.
3. `public/_headers` and `public/_redirects` are copied into `dist` and apply the same CSP, headers, and redirects as `vercel.json`.
4. Add the same environment variable names. Cloudflare sets `CF_PAGES=1`. Do not set it yourself in local `.env`.
5. Pages cannot run a cron. `workers/schedule` is a separate Worker. From that directory, `npx wrangler deploy` after you set `SITE_URL` and `CRON_SECRET` on the Worker. It calls `/api/visa/retain` at 03:00 UTC and `/api/alerts-check` at 04:00 UTC with `Authorization: Bearer`.
6. Local check after a build: `npx wrangler pages dev dist`.

## Environment variable names

Set these on the host. No values belong in this file.

| Name | Where |
| --- | --- |
| `TRAVELPAYOUTS_TOKEN` | Server |
| `TRAVELPAYOUTS_MARKER` | Server, then the outbound book link and the hotel deeplink |
| `TRAVELPAYOUTS_HOTEL_PROGRAM` | Server. Optional. Travelpayouts campaign id on the hotel deeplink (`p`). Defaults to `2076`, the Booking.com id in Travelpayouts' own deeplink example. Hotellook closed on 20 October 2025, and Travelpayouts says no hotel brand currently offers an API to partners. |
| `TRAVELPAYOUTS_BOOKING_AID` | Server. Optional. Booking.com `aid`. Added to the search URL only when it is set. |
| `SITE_URL` | Build. Canonical origin, no trailing slash |
| `BOOKINGS_COUNT` | Build |
| `CONTACT_EMAIL` | Build |
| `CONTACT_PHONE` | Build. Shown only when it has a real number |
| `WHATSAPP_NUMBER` | Build. Same phone rule, also the help link |
| `CORS_ALLOW_WWW` | Server. `1` allows `https://www.takeotrip.com` |
| `UPSTASH_REDIS_REST_URL` | Server |
| `UPSTASH_REDIS_REST_TOKEN` | Server |
| `OPENSKY_COMMERCIAL_OK` | Server. `1` only with a written licence |
| `VISA_ENCRYPTION_KEY` | Server |
| `VISA_RETENTION_DAYS` | Server |
| `VISA_DATA_DIR` | Local only |
| `VISA_REQUIRE_SUPABASE` | Server. `1` forces Supabase even locally |
| `VISA_ALLOW_UNSCANNED_UPLOADS` | Server. `1` accepts unscanned files on a host |
| `SUPABASE_URL` | Server. Required on Vercel and Cloudflare Pages |
| `SUPABASE_SERVICE_ROLE_KEY` | Server |
| `ADMIN_EMAIL` | Server |
| `ADMIN_EMAILS` | Server |
| `ADMIN_PASSWORD_HASH` | Server |
| `ADMIN_TOTP_SECRET` | Server |
| `TURNSTILE_SECRET_KEY` | Server |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build, browser |
| `RESEND_API_KEY` | Server |
| `VISA_EMAIL_FROM` | Server |
| `WHATSAPP_TOKEN` | Server |
| `WHATSAPP_PHONE_ID` | Server |
| `WHATSAPP_TEMPLATE` | Server |
| `WHATSAPP_TEMPLATE_LANG` | Server |
| `CRON_SECRET` | Server |
| `RAZORPAY_KEY_ID` | Server. Unused while visa payments are off |
| `RAZORPAY_KEY_SECRET` | Server. Unused while visa payments are off |
| `STRIPE_SECRET_KEY` | Server. Unused while visa payments are off |

`VERCEL` and `CF_PAGES` are set by the hosts. When either is set, the visa API requires Supabase, uploads stay closed until `VISA_ALLOW_UNSCANNED_UPLOADS=1`, localhost CORS is off, and a failed Upstash call is refused.

Enquiry forms in the HTML are not stored by Vercel or Cloudflare Pages. Do not send passport scans through them.
