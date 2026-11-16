# Takeotrip.com

Flight search for travellers in India. The site is static Astro. Vercel is the default host. Cloudflare Pages runs the same build. Fare calls go through `/api/*` so `TRAVELPAYOUTS_TOKEN` never reaches the browser. See `DEPLOY.md`.

## Local dev

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://127.0.0.1:4177

`npm run dev` serves `/api/*` in the Vite server. `npm run build && npm run preview` is the static site only. Without the dev middleware or a host function, the browser falls back to labelled sample fares.

```bash
npm test
npm run build
```

## Environment

See `.env.example`.

| Name | Where | Purpose |
| --- | --- | --- |
| `TRAVELPAYOUTS_TOKEN` | Server only | `X-Access-Token` for Aviasales data. Empty = labelled samples. |
| `TRAVELPAYOUTS_MARKER` | Server only, then placed on the outbound book link and hotel deeplink | Affiliate tracking. Public by nature once the user clicks Book. |
| `TRAVELPAYOUTS_HOTEL_PROGRAM` | Server only | Optional Booking.com campaign id. Defaults to `2076`. |
| `TRAVELPAYOUTS_BOOKING_AID` | Server only | Optional Booking.com `aid`. Omitted when empty. |
| `SITE_URL` | Build | Canonical origin, no trailing slash. |
| `BOOKINGS_COUNT` | Build | Positive integer from your Travelpayouts report. Hidden when empty. Not a live counter. |
| `CONTACT_EMAIL` | Build | Shown on the privacy page when it looks like an email. |
| `VISA_ENCRYPTION_KEY` | Server | 32-byte base64 AES-256-GCM key for passport numbers. |
| `VISA_RETENTION_DAYS` | Server | Days after completed/rejected before documents and personal fields are deleted. Default 30. |
| `SUPABASE_URL` | Server | Free Supabase project URL. Required when `VERCEL` or `CF_PAGES` is set. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Service role only. Never the anon key, never in the browser. |
| `VISA_REQUIRE_SUPABASE` | Server | Set to `1` to refuse the local file store. |
| `ADMIN_EMAIL` / `ADMIN_EMAILS` | Server | Allowlist for the visa desk. Comma-separated if you set `ADMIN_EMAILS`. |
| `ADMIN_PASSWORD_HASH` | Server | scrypt hash from `npm run visa:admin`. |
| `ADMIN_TOTP_SECRET` | Server | Base32 authenticator secret from the same command. |
| `TURNSTILE_SECRET_KEY` | Server | Cloudflare Turnstile. Empty skips the captcha. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build, browser | Turnstile site key. The only visa key with a `PUBLIC_` prefix. |
| `RESEND_API_KEY` / `VISA_EMAIL_FROM` | Server | Status email. Both empty skips email; the tracking link is still shown once. |
| `WHATSAPP_TOKEN` / `WHATSAPP_PHONE_ID` / `WHATSAPP_TEMPLATE` | Server | WhatsApp Cloud API. Off until all three are set. Template needs one body variable. |
| `WHATSAPP_TEMPLATE_LANG` | Server | Template language code. Default `en`. |
| `CRON_SECRET` | Server | `POST` or `GET /api/visa/retain` and `/api/alerts-check`. Header `x-cron-secret` or `Authorization: Bearer`. |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `STRIPE_SECRET_KEY` | Server | Unused while `visaPayments.enabled` is false. |

Do not prefix the token, the encryption key, or the service role key with `PUBLIC_`.

## Hosts

Vercel is the default. Cloudflare Pages uses the same `dist` output. Steps and the env-var names are in `DEPLOY.md`. `docs/DEPLOYMENT-HI.md` is an old Netlify guide and does not deploy anything.

Enquiry forms stay in the HTML. They are not collected by a host form product. There is no B2B or travel-agent form. Do not use those forms for passport scans. Visa files need Supabase, which is required when `VERCEL` or `CF_PAGES` is set.

Git Gateway does not work with Origin. Publish posts as Markdown (below). Decap at `/admin` is documentation plus an optional local backend (`npx decap-server`). Do not expect a Git Gateway login.

## Logo

Navy wordmark on white surfaces. White wordmark only on the navy top bar is not used; the footer is navy and uses the white file.

1. Replace `public/brand/source/logo-color.png` (navy, transparent) and `public/brand/source/logo-white.png` (white, transparent).
2. Run `npm run brand`.
3. That rewrites the AVIF/WebP/PNG wordmarks, the T favicon, app icons, `public/og.png`, and `src/data/brand.metrics.json`.

Every `<img alt="Takeotrip.com">` reads those paths through `src/data/brand.ts`. One module, two source files, because light and dark navy need different artwork.

## Photos

Credits, photographers, and licences: `IMAGE_CREDITS.md`. Originals are in `images/originals`. The site serves cropped responsive files from `public/images`.

## Posts

Create `src/content/blog/my-slug.md`. The filename is the slug published at `/traveljournal/my-slug`.

```yaml
---
title: 
description: 
pubDate: 2026-11-06
author: Arjun Mehta
category: Routes
tags:
  - delhi
lang: en
relatedRoutes:
  - delhi-to-goa
placeholderFares: true
---
```

The Travel Journal is English only. `lang` stays `en`. Do not invent fare statistics. Link to a route page, or mark the number as a sample. The public URL is `/traveljournal/<slug>`.

## Trust copy

`src/data/site.ts` holds the top-bar contact, trust badges, feature row, airline list, and payment marks.

- Contact email and phone start as placeholders (`contact.placeholder: true`) and are not `mailto:` links until you replace them and set `placeholder` to false.
- “Best Price Guarantee” and “24/7 Support” are in the list with `enabled: false`. Turn them on only if you actually offer them.
- `payments.enabled` defaults to false. Takeotrip does not charge the card. If you show marks, keep the label “Partners accept”.
- Airline names are “compare fares from airlines including”, not “our partners”.

## Keyword and content guide

The keyword map is `docs/SEO-KEYWORDS.md`. One primary keyword per public URL. The site language is `en-IN`. The Travel Journal and the route pages are English. The Travel Journal URL is `/traveljournal`.

`npm run build` runs `scripts/check-seo.mjs` after the static build. The build fails if any page has a missing or duplicate title, a missing or duplicate meta description, a title over 60 characters, a description over 155 characters, more than one H1, an image without alt text, or a leftover FAQ block.

Long-tail stories still belong in the Travel Journal: “cheapest flights Delhi to Goa”, “affordable months to fly to Dubai”. Do not invent fare statistics. Link to a route page, or mark the number as a sample.

Publish seasonal stories two to three months before the holiday (Diwali notes in July or August, Christmas in September, summer breaks in February or March). Refresh posts about once a quarter.

Travelpayouts says its AI optimization tool, available after signup, can raise content earnings by up to 30%. That is their claim, not a measurement from this site.

`/llms.txt` and `/humans.txt` describe the public site. Security limits and the gaps that remain before a real deployment are in `SECURITY.md`.

## Travelpayouts Drive

Public pages load the owner’s Drive snippet from `https://tpembars.com` as the last element in `<body>`. The inner loader still appends its script to `document.head`. It is not loaded on `/admin` (Travel Journal admin or visa desk), `/visa/<country>/apply`, or `/visa/track`. Those pages collect passport numbers and scans. The layout prop is `allowThirdPartyMonetization`, default true, and the layout also turns it off when the path is one of those routes.

To disable it everywhere, set the default of `allowThirdPartyMonetization` to `false` in `src/layouts/Base.astro`, or delete that script block. Brands, widgets, and any extra excluded pages are managed in the Travelpayouts dashboard, not in this repo. Dashboard exclusions do not replace the code flag on the visa form.

The same guide is on [/resources](/resources).

## Visas

`/visa` is a directory for Indian passport holders. Categories, fees, and times are copied only from India's Ministry of External Affairs or the destination government. Everything else says "Verify with official source". Edit `src/data/visa/countries.json` (regenerate with `npm run visa:data` only if you mean to rebuild that file from `scripts/build-visa-data.py`).

```bash
npm run check:visa-links
```

The checker writes `src/data/visa/link-check-report.json`. A 404 is broken. A timeout or a 403 from a government site is "manual check", not a reason to delete a known official URL.

Filing is open for seven countries: the UAE, Thailand, Cambodia, Vietnam, Indonesia, Malaysia, and the Philippines. The researched notes are in `src/data/visa/launch.ts` and replace the shorter directory rows for those slugs. Other countries stay in the directory and show Coming soon plus an enquiry. They do not have an apply page.

A visa-free stay, or an arrival card such as TDAC or MDAC, is not sold as an application. The apply form only lists options marked `needsApplication`.

Takeotrip files visa requests for the traveller. The person applies on `/visa/<country>/apply`. Official government URLs stay on the country page as citations. They are not the button. `/visa/<country>/apply` and `/visa/track/<ref>` are `noindex`. `/admin/visa` is `noindex` and `/admin` is disallowed in `robots.txt`. The sitemap does not list them.

The service fee is Takeotrip's own price in `src/data/visa/pricing.ts`. Government fees are shown only when `country.fees` was copied from a source. Photo sizes are not invented: the form checks type, a 5MB cap, and that an image is between 100 and 10000 pixels, and it strips EXIF.

### Store

Passport scans cannot go through the enquiry forms. On Vercel and Cloudflare Pages the API refuses to start unless `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are set. Local `npm run dev` uses `.data/visa-private` (gitignored) so you can try the form. Do not use that folder for real passports.

1. Create a free project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open the SQL editor and run `supabase/visa.sql`. That creates `visa_records`, `visa_audit`, and `visa_sessions` with row level security and no anon policies, plus a private Storage bucket `visa-documents`.
3. Project Settings → API. Copy the project URL and the **service role** key into the host env. Not the anon key.
4. Generate `VISA_ENCRYPTION_KEY` (32 bytes, base64) and set it on the host and in local `.env`.
5. `ADMIN_PASSWORD='a long passphrase' npm run visa:admin` prints `ADMIN_PASSWORD_HASH` and `ADMIN_TOTP_SECRET`. Put both in env. Add the TOTP secret to an authenticator app. Set `ADMIN_EMAIL` to the owner's email.

The desk is `/admin/visa` (email, password, authenticator code). It is separate from Decap at `/admin`. Sessions are httpOnly cookies and last 30 minutes. Document links last about 60 seconds and only work while that session is valid.

### Email, WhatsApp, retention, payments

Resend: set `RESEND_API_KEY` and `VISA_EMAIL_FROM`. Without them, the confirmation screen still shows the tracking link once. Status changes email the traveller without repeating the secret.

WhatsApp Cloud API stays off until `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, and `WHATSAPP_TEMPLATE` are set. The template must be approved in the owner's Meta business account and must have one body variable, `{{1}}`, for the message text. `WHATSAPP_TEMPLATE_LANG` defaults to `en`. The desk also shows a `wa.me` link for the admin. That link does not send a message by itself.

Retention: Vercel Cron calls `GET /api/visa/retain` daily at 03:00 UTC. Fare alerts run at 04:00 UTC on `/api/alerts-check`. Cloudflare Pages has no cron; `workers/schedule` is a separate Worker for the same two URLs. You can also call either URL with header `x-cron-secret` or `Authorization: Bearer` set to `CRON_SECRET`. Default wait is 30 days after completed or rejected, then files and personal fields are deleted. A short audit row remains. The tracking page has "Delete my data".

India's Digital Personal Data Protection Act, 2023 can apply. The privacy page states what is collected, who can open the files, how long they are kept, and how to delete them. Have a lawyer review that page before you rely on it.

Payments: `src/lib/visa/payments.ts` is a hook. `visaPayments.enabled` is false, so the form does not charge a card. Razorpay and Stripe env names are reserved and unused.

Apply and track pages need the dev server or a host function. `astro preview` is static and has no visa API.

## Stack

Astro static output, one Web `/api` handler with a Vercel function and a Cloudflare Pages Function, a small Three.js globe and GSAP scroll on capable desktops only, after first paint. Mobile and `prefers-reduced-motion` skip both.
