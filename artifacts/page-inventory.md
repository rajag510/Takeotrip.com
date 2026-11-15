# Takeotrip page inventory

Recorded from this repository before the visual redesign on branch `redesign-2026`. The redesign may change layout and styling only. Every URL, tool, field, filter, and option below must still exist afterward.

This file is a route inventory. It is not a security report.

## Stack

- Astro 7.4.7, static output, `trailingSlash: never`
- Build: `npm run build` (`astro build`, then SEO and private-report checks)
- Output directory: `dist`
- Node: `22.x` (`engines.node`). Vercel does not use an open range such as `>=22`.
- Server routes: `src/lib/api.ts`, called from `api/index.ts` on Vercel and `functions/api/[[path]].ts` on Cloudflare Pages. Relative imports in that server graph use `.js` so Node ESM can load the compiled function. `astro dev` uses the same handler.
- Host update after the inventory: Netlify files are removed. Redirects and CSP are in `vercel.json` and `public/_redirects` / `public/_headers`, written by `scripts/sync-platform-config.mjs`. Vercel rewrites `/api/:path*` to that one function. Cloudflare Pages routes `/api/*` with the catch-all function.

## Redirect URLs (not separate content pages)

These URLs are part of the site. They must keep sending people to the same targets.

| URL | Behavior | Where it is defined |
| --- | --- | --- |
| `/tools/currency` | 301 to `/currency-converter` | `vercel.json`, `public/_redirects`, dev middleware |
| `/tools/currency/` | 301 to `/currency-converter` | `vercel.json`, `public/_redirects` |
| `/tools/budget` | 301 to `/trip-budget-calculator` | `vercel.json`, `public/_redirects`, dev middleware |
| `/tools/budget/` | 301 to `/trip-budget-calculator` | `vercel.json`, `public/_redirects` |
| `/hi/flights/delhi-se-dubai` | 301 to `/flights/delhi-to-dubai` | `vercel.json`, `public/_redirects`, dev middleware |
| `/hi/flights/delhi-se-goa` | 301 to `/flights/delhi-to-goa` | `vercel.json`, `public/_redirects`, dev middleware |
| `/hi/flights/*` | 301 to `/flights` | `vercel.json`, `public/_redirects`, dev middleware |
| `/blog/delhi-se-goa-sasta-ticket` | 301 to `/blog/cheapest-flights-delhi-to-goa` | `vercel.json`, `public/_redirects`, dev middleware |
| `/blog/thailand-visa-kaise-apply-kare` | 301 to `/visa/thailand` | `vercel.json`, `public/_redirects`, dev middleware |
| `/visa/track/*` | 200 rewrite to `/visa/track` (browser URL stays, so the reference in the path still works) | `vercel.json`, `public/_redirects` |
| `/favicon.ico` | 200 rewrite to `/brand/favicon.ico` | `vercel.json`, `public/_redirects` |
| `/api/*` | Same Web handler on Vercel (`api/index.ts`) and Cloudflare Pages (`functions/api/[[path]].ts`) | `src/lib/api.ts` |
| `/api/visa/*` | Visa subroutes on that same handler | `src/lib/visa/http.ts` |

There is no content page at `/tools/*` in `src/pages`. The currency converter and the trip budget calculator are the tools. `/tools/currency` and `/tools/budget` must continue to resolve to those tools.

## API routes

All of these are dispatched by `src/lib/handlers.ts` except visa, which uses `src/lib/visa/http.ts`.

| Route | What it does | Data source | Env it needs |
| --- | --- | --- | --- |
| `GET /api/flights` | Cached fare search. Book links include `marker` and `sub_id`. | Travelpayouts Aviasales when `TRAVELPAYOUTS_TOKEN` is set. Labelled samples when it is empty. | `TRAVELPAYOUTS_TOKEN`, `TRAVELPAYOUTS_MARKER` |
| `GET /api/places` | City and airport suggestions | Travelpayouts places autocomplete, merged with the local list in `src/lib/places.ts` | None |
| `GET /api/hotels` | 302 to Hotellook with marker and sub_id | Built in `src/lib/affiliate.ts` | `TRAVELPAYOUTS_MARKER` |
| `GET /api/deals` | Cheapest cached round trips and weekend windows. No sample fares. | Travelpayouts | `TRAVELPAYOUTS_TOKEN`, `TRAVELPAYOUTS_MARKER` |
| `GET /api/calendar` | Cheapest cached one-way day in a month. No sample fares. | Travelpayouts month matrix | `TRAVELPAYOUTS_TOKEN` |
| `GET /api/fx` | Reference rates for the converter and the budget page | Frankfurter, ECB. AED is derived from the 3.6725 dirham peg. | None |
| `GET /api/rates` | Single pair from the free currency table. Not used by a page at inventory time. The function still exists. | `fawazahmed0/currency-api` | None |
| `GET/POST /api/alerts` | Fare-alert status, confirm, and unsubscribe | Supabase, Resend, Travelpayouts. Stays off until those are set. | `RESEND_API_KEY`, `VISA_EMAIL_FROM`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TRAVELPAYOUTS_TOKEN`, optional `TURNSTILE_SECRET_KEY` |
| `GET /api/positions` | Aircraft positions. Refuses without a commercial licence. No sample aircraft. | OpenSky only when `OPENSKY_COMMERCIAL_OK=1` | `OPENSKY_COMMERCIAL_OK` |
| `POST /api/visa/apply` | Start a visa file | Supabase on Netlify, or `.data/visa-private` locally | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `VISA_ENCRYPTION_KEY`, optional Turnstile |
| `POST /api/visa/upload` | Passport and photo upload | Same store | Same, plus `VISA_ALLOW_UNSCANNED_UPLOADS` only if explicitly set |
| `POST /api/visa/submit` | Submit the file | Same store | Same |
| `GET /api/visa/track` | Status for one reference | Same store | Same |
| `POST /api/visa/track/delete` | Delete my data | Same store | Same |
| `POST /api/visa/admin/login` | Visa desk login | Password hash and TOTP | `ADMIN_EMAIL` or `ADMIN_EMAILS`, `ADMIN_PASSWORD_HASH`, `ADMIN_TOTP_SECRET` |
| `POST /api/visa/admin/logout` | End the desk session | Cookie | None |
| `GET /api/visa/admin/me` | Session check | Cookie | None |
| `GET /api/visa/admin/applications` | List and open files. Filters: status, q | Same store | Admin session |
| `GET /api/visa/admin/file` | Short-lived document link | Same store | Admin session |
| `POST /api/visa/retain` | Retention job | Same store | `CRON_SECRET` or the scheduled function |

Scheduled functions: `visa-retain` at 03:00, `alerts-check` at 04:00.

Other server env used by pages, not by a single route: `SITE_URL`, `BOOKINGS_COUNT`, `CONTACT_EMAIL`, `WHATSAPP_NUMBER`, `PUBLIC_TURNSTILE_SITE_KEY`, `RESEND_API_KEY`, `VISA_EMAIL_FROM`, `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID`, `WHATSAPP_TEMPLATE`, `WHATSAPP_TEMPLATE_LANG`, `VISA_RETENTION_DAYS`, `VISA_REQUIRE_SUPABASE`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CORS_ALLOW_WWW`. Razorpay and Stripe names are reserved and unused while visa payments are off.

## Static pages

| URL | Purpose | Tools and options | Data source |
| --- | --- | --- | --- |
| `/` | Home search and route highlights | Search panel (below). Trust badges. Feature links. Deal cards for four routes. FAQ. Corporate enquiry. Utility links. Airline name list. Placeholder traveler notes. Decorative globe. | `src/data/site.ts`, `src/data/routes.ts`, `src/data/testimonials.ts`, `searchFlights` |
| `/flights` | Flight search and route index | Same search panel with subid `takeotrip-flights`. City links. Every English route guide. FAQ. | `src/data/routes.ts` |
| `/flights/dates` | Month of cached one-way fares | Fields: origin, destination, month. No sample fares. | `GET /api/calendar` |
| `/flights/cheap-flights-from-delhi` | Delhi fare note | Links to search and visa | Page copy |
| `/flights/cheap-flights-from-mumbai` | Mumbai fare note | Links to Dubai holiday and visa | Page copy |
| `/flights/cheap-flights-from-bangalore` | Bangalore fare note | Link to Bengaluru–Singapore | Page copy |
| `/search` | Fare results, noindex | Search panel plus `#fare-results` | `GET /api/flights` |
| `/deals` | Cached deals, no sample prices | Origin select: DEL, BOM, BLR, HYD, MAA, CCU, COK, AMD, GOI, PNQ, JAI. Cheapest list and weekend list. | `GET /api/deals` |
| `/hotels` | Hotel handoff | Fields: destination, checkIn, checkOut, adults, subid `takeotrip-hotels`. FAQ. Links to Dubai and Bangkok. | `GET /api/hotels` to Hotellook |
| `/hotels/dubai` | Area guide, no invented rate | Enquiry form `dubai-hotel-enquiry` | Page copy, Hotellook via homepage |
| `/hotels/bangkok` | Area guide, no invented rate | Enquiry form `bangkok-hotel-enquiry` | Page copy |
| `/holidays` | Four illustrative outlines | Bali, Dubai, Phuket, Maldives. Badge says Illustrative. Enquiry `holiday-enquiry`. FAQ. | `src/data/holidays.ts` |
| `/holidays/thailand-tour-package` | Thailand outline, no package price | Enquiry `thailand-package-enquiry` | Page copy |
| `/holidays/dubai-holiday-package` | Dubai outline, no package price | Enquiry `dubai-package-enquiry` | Page copy |
| `/visa` | Directory for Indian passports | Search box, region select, category select. Cards for every country. Enquiry `visa-enquiry`. FAQ. | `src/data/visa/countries.json` plus `launch.ts` |
| `/visa-map` | Map of the same categories | Legend filters are visual categories. Form fields: q, category. FAQ. | Same visa data, `world-map.svg` |
| `/visa/track` | Private status, noindex | Loads `/api/visa/track` from the path reference and `k`. Extra upload. Delete my data. | Visa store |
| `/currency-converter` | Rupee converter | Amount, from, to, swap, search inside the picker, ten currency cards. FAQ. | `GET /api/fx` |
| `/trip-budget-calculator` | Trip estimate | Origin, destination, depart, return, travellers, rooms, style (budget, mid, premium), fare, hotel, food, local. Hotel handoff uses subid `takeotrip-budget`. FAQ. | `GET /api/flights`, `GET /api/fx`, math in `src/lib/budget.ts` |
| `/flight-status` | Opens the airline's own status page | Airline select: AI, 6E, IX, QP, SG, AK. Flight number. Date. Recent searches on this browser. FAQ. | `src/lib/flight-status.ts`. No status API is called. |
| `/tracker` | Aircraft positions | Button "Check the feed". Empty until a licence flag is set. | `GET /api/positions` |
| `/guides/baggage-web-check-in` | Official baggage and check-in links | Five airline links | Page copy |
| `/blog` | English journal index | One card per post. FAQ. | `src/content/blog` |
| `/about` | What the site is | None | Page copy |
| `/corporate` | Route enquiry, not a fare contract | Enquiry `corporate-enquiry` | Enquiry component |
| `/insurance` | Insurance enquiry, not a policy | Enquiry `insurance-enquiry` | Enquiry component |
| `/resources` | Content guide | None | Page copy |
| `/privacy` | Privacy note | None | Page copy |
| `/terms` | Terms | None | Page copy |
| `/disclosure` | Affiliate disclosure | None | Page copy |
| `/admin` | Blog admin notes, noindex | Button "Load Decap anyway" | `public/admin/index.html`, `public/admin/config.yml` |
| `/admin/visa` | Visa desk, noindex | Login fields: email, password, totp, website honeypot. Then status filter, search, status changes, notes, messages, delete. | Visa admin API |
| `/404` | Missing page, noindex | Links home and to flights | Page copy |
| `/robots.txt` | Crawler rules | Disallow `/admin`, `/api/`, `/visa/track`, `/visa/*/apply` | `src/pages/robots.txt.ts` |
| `/sitemap.xml` | Indexable URLs | Built list below, plus blog posts and visa countries and flight routes | `src/pages/sitemap.xml.ts` |

Also on disk, not HTML routes: `/llms.txt`, `/humans.txt`, `/site.webmanifest`, brand files, images.

## Search panel (home, flights, and `/search`)

Tabs and the visa link must all remain.

- Flights. Fields: trip (`round` or `oneway`), origin, destination, depart, return, adults (1–9), hidden currency `INR`, hidden subid (default `takeotrip-home`). Swap control. Place suggestions. Submit goes to `/search`.
- Hotels. Fields: destination, checkIn, checkOut, adults (1–4), subid `takeotrip-hotels`. Submits to `/api/hotels`.
- Holidays. Form `holiday-enquiry`. Fields: form-name, bot-field, name, email, message. Netlify form.
- Flight tracker tab. Form `tracker-enquiry`. Fields: form-name, bot-field, email, flight. Netlify form. Copy says a live tracker is not connected.
- Visa tab link to `/visa`.

## Homepage sections that must remain

1. Hero: "Book flights with confidence", search link, deals link.
2. Search panel.
3. Popular routes from `popularRouteSlugs`.
4. Trust badges that are enabled. Disabled badges ("Best Price Guarantee", "24/7 Support") stay off.
5. Feature row from `src/data/site.ts`.
6. Popular flight deals, with Sample or Cached fare badges, link "See all deals", and `id="deals"`.
7. FAQ "Book flights: FAQs".
8. Corporate travel enquiry. Fields: company, email, message, bot-field.
9. Tools: aircraft positions, currency converter, visa, travel insurance.
10. Airline and agency names, labelled as trademarks, not partners.
11. Traveler notes, still marked placeholder.
12. Globe note. The canvas is decoration and still skips reduced motion and small screens.

## Dynamic routes

Flight guides (`/flights/:slug`), English only:

- delhi-to-dubai
- mumbai-to-london
- delhi-to-new-york
- bengaluru-to-singapore
- delhi-to-goa
- mumbai-to-bangkok
- delhi-to-bangkok
- mumbai-to-dubai
- delhi-to-kuala-lumpur

Each page searches cached fares for that pair (subid `takeotrip-route-{slug}`), shows a labelled sample when the token is missing, and keeps the route copy in `src/data/routes.ts`.

Blog posts (`/blog/:slug`):

- how-takeotrip-shows-fares (How it works, 2026-11-01). Live journal group: Travel & News.
- cheapest-flights-delhi-to-goa (Routes, 2026-10-02). Live journal group: Guides.
- affordable-months-fly-dubai (Seasons, 2026-09-18). Live journal group: Travel Tips.
- bengaluru-singapore-when-to-book (Routes, 2026-08-20).
- mumbai-bangkok-long-weekend (Guides, 2026-07-15).

Visa country pages: 198 records in `src/data/visa/countries.json`, one URL `/visa/:slug` each. Seven launch countries replace the short row with researched copy and `service: live`: united-arab-emirates, thailand, cambodia, vietnam, indonesia, malaysia, philippines. Other Indian-passport rows stay Coming soon. Apply pages exist only where a visa type has `needsApplication`. Those seven countries are the ones with that flag. Apply pages are noindex. The apply form fields are: fullName, nationality, passportNumber, passportExpiry, depart, ret, visaOption, purpose, email, whatsapp, website honeypot, passport file, photo file, consent. Turnstile renders only when `PUBLIC_TURNSTILE_SITE_KEY` is set. Payments stay off.

## Forms that must keep their names

- newsletter (footer)
- flight alert dialog: origin, destination, month, targetPrice, email, website honeypot
- corporate-enquiry (homepage and `/corporate` uses the shared enquiry form with the same name)
- holiday-enquiry (search panel and `/holidays`)
- tracker-enquiry
- visa-enquiry
- visa-soon (country pages that are not open)
- dubai-hotel-enquiry, bangkok-hotel-enquiry
- dubai-package-enquiry, thailand-package-enquiry
- insurance-enquiry
- Shared enquiry fields: name, email, message, bot-field, optional country

## Live site sections that are not in this repo at inventory time

Checked against https://www.takeotrip.com on 15 Nov 2026. They are not routes in `src/pages` today. `/news`, `/guides`, `/tips`, and `/journal` return 404 on the live site. The labels are homepage filters and blog stories. `/esim` is a real live page and is absent here. The car-rental tab is on the live search panel and is absent here. Adding them must not delete anything in the tables above.

Live homepage blocks to keep as well as the repo blocks:

- Explore by Travel Style: Adventure, Culture, Nature, Wellness, Food & Drink
- Banner: "Make room for a little more Bali." Link to `/holidays`
- Route ideas labelled sample fares: Delhi–Goa, Delhi–Mumbai, Delhi–Dubai, Delhi–Bangkok
- Curated places: Santorini, Krabi, Kyoto, Machu Picchu
- Travel Journal filters: All stories, Guides, Travel & News, Travel Tips, with the three posts above

## Before check

Done by reading `src/pages`, `netlify.toml`, `astro.config.mjs`, and the handlers before editing the layout. No route in the tables above was removed in that read. `/tools/currency` and `/tools/budget` are redirects, not built HTML pages, and both targets exist.

## After check

Checked on 15 Nov 2026 after the redesign build (`npm test` 30 passed, `npm run build` SEO check passed for 258 pages).

Built HTML exists for every static route in the tables above, including `/tools/currency`, `/tools/budget`, `/esim`, `/blog/news`, `/blog/guides`, and `/blog/tips`. Seven visa apply pages still build. 198 visa country pages still build. Nine flight guides and five blog posts still build.

Dev server checks:

- `/tools/currency` returns 301 to `/currency-converter`.
- `/tools/budget` returns 301 to `/trip-budget-calculator`.
- `GET /api/flights` returns labelled samples and a book link with `sub_id=takeotrip-search`. No token is in the payload.
- `GET /api/fx` returns ECB rates through Frankfurter, including USD.
- `GET /api/hotels` with a city and dates returns 302 to Hotellook with `sub_id=takeotrip-hotels`. A request without dates returns 400.
- `GET /api/deals` returns 503 and says sample fares are not shown, because the fare token is not set.
- `GET /api/positions` returns 403 and says live positions are off.

Homepage HTML still contains the original sections (hero wording, search fields, popular routes, trust row, deals with “See all deals”, FAQ, corporate enquiry, tools, airline names, placeholder traveler notes, globe) and the added live sections (travel styles, Bali banner, labelled sample route cards, curated places, journal filters for Guides, Travel & News, and Travel Tips). Search tabs still include Flights, Hotels, Car rentals, Holidays, Flight Tracker, and Visa. Deal prices are not invented on `/deals`.
