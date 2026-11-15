# Design notes

These notes record what was actually opened while polishing the search and cards. They are not a claim that the live sites were screenshotted.

## What loaded

- MakeMyTrip flights (`https://www.makemytrip.com/flights/`) returned HTTP 500 to this environment. The page was not seen.
- Airplanes.live terms (`https://airplanes.live/terms-of-use/`) returned HTTP 500. The licence text was not read.
- OpenSky terms were read from `https://opensky-network.org/about/terms-of-use`. Commercial use and operational use of the REST API both need a written licence. Anonymous access is for non-profit research and education.
- OpenSky REST limits were read from `https://openskynetwork.github.io/opensky-api/rest.html`. Anonymous calls get 400 credits a day per endpoint group. A wide bounding box costs more than one credit. The API has a history of missing CORS headers, so a browser should not call it directly.
- Secondary write-ups, not the live products, described Expedia and Agoda cards: `https://www.uxsnaps.com/hotel-search-results` and `https://medium.com/design-bootcamp/booking-vs-agoda-what-makes-a-better-hotel-search-experience-part-i-2fc53f054c9b`. A public MakeMyTrip heuristic note is at `https://medium.com/@priyank_agarwal/heuristic-evaluation-on-makemytrip-f25bbe0130d1`.

## Patterns used, without copying their brands

- A From / To pair with a swap control, then dates, then travellers, then one search button. Cabin class is not on this form because Aviasales chooses it later.
- Hotel search states the city, dates, and guest count before the handoff. It does not invent a results list.
- Cards use a 3:2 image, a short badge, the name, and a price with a unit (per adult, or an illustrative package total). No struck-through prices, ratings, or “only 2 left”.
- Homepage deal badges stay “Sample” or “Cached fare”.
