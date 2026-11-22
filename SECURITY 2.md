# Security notes for Takeotrip.com

This file describes what the code does. It is not a penetration test and not a guarantee. Nothing here was verified on a live Vercel, Cloudflare, Supabase, or Resend account.

## What the site is

Takeotrip shows cached flight fares and sends the traveller to Aviasales or the airline to pay. Hotel search opens Booking.com through a Travelpayouts deeplink. Hotellook closed on 20 October 2025. Holiday and other enquiries are HTML forms and are not stored by a host form product. Visa assistance, for seven countries, is filed by Takeotrip. The government decides the visa. The site cannot approve one.

## Threat model

| Risk | What we do in code | What this does not prove |
| --- | --- | --- |
| Secret tokens in the browser | Fare and visa secrets are read with `process.env` on the server. Client scripts do not name those variables. | A production bundle was not inspected on Vercel or Cloudflare. |
| Forged flight searches | Origin and destination must be 3-letter codes. Dates must be real, ordered, and inside about a year. Unknown query keys are ignored. Upstream URLs are fixed hosts. | The IATA check is a format allowlist, not a list of every airport. |
| Request floods | Search, places, hotels, rates, visa apply, upload, and login are counted per IP. | Without Upstash this count is per function instance. Vercel and Cloudflare can run more than one. |
| Forged visa posts | Mutations need `Origin` on the allowlist and `x-takeotrip-request: visa`. | A stolen tracking link can still open that one application. |
| Malicious uploads | JPG, PNG, and PDF are recognized by magic bytes. Active PDF actions and obvious script polyglots are rejected. Files are stored under random names and downloaded as attachments. | No malware scanner is installed. On Vercel or Cloudflare Pages, uploads stay closed unless `VISA_ALLOW_UNSCANNED_UPLOADS=1`. |
| Stolen admin session | Cookie is HttpOnly and SameSite=Strict, lasts 30 minutes, and login needs a password hash plus TOTP. | Cookie `Secure` follows HTTPS. That was not checked on the live domain. |
| Cross-site reads of the API | `Access-Control-Allow-Origin` is the apex `https://takeotrip.com`. `www` is added only if `CORS_ALLOW_WWW=1`. Localhost is allowed only when `VERCEL` and `CF_PAGES` are unset. Requests with no `Origin` are not treated as browser cross-origin calls. | CORS is not a substitute for the visa session or the tracking secret. |

## Secrets

Server-only names: `TRAVELPAYOUTS_TOKEN`, `SUPABASE_SERVICE_ROLE_KEY`, `VISA_ENCRYPTION_KEY`, `RESEND_API_KEY`, `ADMIN_PASSWORD_HASH`, `ADMIN_TOTP_SECRET`, `WHATSAPP_TOKEN`, `TURNSTILE_SECRET_KEY`, `CRON_SECRET`, `UPSTASH_REDIS_REST_TOKEN`, `RAZORPAY_KEY_SECRET`, `STRIPE_SECRET_KEY`.

Public on purpose: `TRAVELPAYOUTS_MARKER` on outbound book and hotel links, and `PUBLIC_TURNSTILE_SITE_KEY` in the browser widget. Do not put a secret in a `PUBLIC_` variable.

`src/data/site.ts` email and phone are placeholders. They are not a security contact. No report address is published until `CONTACT_EMAIL` is a real inbox.

## Rate limits

Search, hotels, and rates: 30 requests an hour per IP. Places: 60. Visa apply: 8. Visa upload: 20. Admin login: 8. A 429 response includes `Retry-After`. The header `x-rate-limit-scope` is `instance` or `shared`.

Shared counts need `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. If those are set and Upstash cannot be reached while `VERCEL` or `CF_PAGES` is set, the request is refused. If they are unset, the limit is memory inside one instance and a second instance does not see it.

On Cloudflare Pages the IP is `cf-connecting-ip`. On Vercel it is `x-real-ip`. `x-forwarded-for` is used only when both of those host variables are unset, because a client can spoof that header.

## Visa files

Allowed types are JPEG, PNG, and PDF, checked from the file bytes. The size cap is 5MB. Photos must be 100 to 10000 pixels on a side, and EXIF is stripped. The stored name is random. The admin download is `Content-Disposition: attachment`.

There is no malware scanner in this repo. Nothing is sent to a scanning vendor. A hosted runtime (`VERCEL` or `CF_PAGES`) rejects uploads until `VISA_ALLOW_UNSCANNED_UPLOADS=1`. Setting that flag means the owner accepts unscanned files. Do not describe those files as scanned.

## Aircraft positions

`/tracker` does not call OpenSky unless `OPENSKY_COMMERCIAL_OK=1`. OpenSky’s terms, read from https://opensky-network.org/about/terms-of-use, require a written licence for commercial use and for operational REST use. Anonymous access is described as non-profit research and education. airplanes.live’s terms page did not load during this review, so that API is not used. The page shows no invented aircraft. A licensed response is positions only, at most 40 rows, cached for 60 seconds, and the browser is told not to refresh faster than once a minute. Coverage over India depends on volunteer receivers and can be sparse. This is not flight-number tracking.

## Fonts

Public pages load Inter for body text and Manrope for headings from Google Fonts, weights 400, 500, 600, and 700 only. The browser requests `fonts.googleapis.com` for the stylesheet and `fonts.gstatic.com` for the files. Those hosts are in `style-src` and `font-src`. They are not added to `script-src`. Google can see the page address that requested the font. System fonts remain the fallback if that request is blocked.

## Headers

`vercel.json` and `public/_headers` send `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` with camera, microphone, and geolocation off, and `Strict-Transport-Security: max-age=15552000`. `scripts/sync-platform-config.mjs` writes both from the same list.

HSTS does not use `includeSubDomains` or `preload`. Those stay off until the owner confirms every subdomain is on HTTPS. Whether browsers actually see HSTS depends on the host serving this site over HTTPS. That was not verified on a deployment.

The public content security policy allows `'unsafe-inline'` scripts because the Travelpayouts Drive snippet and Astro's inline scripts are inline. It does not allow `'unsafe-eval'` or a wildcard script host. `https://tpembars.com` is allowed on public pages for Drive. Admin, `/visa/*/apply`, and `/visa/track` use a stricter policy and the layout does not emit the Drive snippet there. Drive is a third-party script. It can change what it loads later. That residual risk is accepted only on public pages.

## Admin

Login needs an allowlisted email, a scrypt password hash (`N=16384`, `r=8`, `p=1`), and a 6-digit TOTP code. Failures use the same message for a bad email, password, or code. The session id is random, stored as a hash, and the cookie ends after 30 minutes.

## Supabase

The server uses the service role over HTTPS REST. Filters put the reference through `encodeURIComponent`. There is no SQL string built from user text. `supabase/visa.sql` turns on row level security and adds no anon policies. The service role bypasses RLS, so the key must stay on the server. Tracking responses do not include storage paths or the passport number. Admin file links expire in about 60 seconds and still need the admin session.

## Forms that are not the visa API

Holiday, corporate, insurance, newsletter, and similar forms are HTML posts. There is no travel-agent or B2B form. They have a honeypot and length limits in the HTML. This codebase does not run those submissions through the visa validator, and neither Vercel nor Cloudflare Pages stores them as a form product. There is no blog comment system.

## Reporting

No verified contact inbox is configured in this repository. Do not send a vulnerability report to the placeholder address in the header. Set `CONTACT_EMAIL` before publishing a report address.
