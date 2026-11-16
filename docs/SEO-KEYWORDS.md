# Keyword map

Checked against public search language on 7 November 2026. Sources: Google Flights titles for India (`Cheap flights from Mumbai to Bangkok`, `Cheap flights to Bangkok`), airline pages that lead with “flights to Thailand”, and the query shapes people type on MakeMyTrip, Cleartrip, and Atlys (city + “flights”, “visa from India”, “hotels in”, “tour package”). No search-volume number is copied, because those tools do not publish a stable public count.

Rules:

- One primary keyword per URL. A second page must not use the same primary.
- Title tag is the primary plus ` | Takeotrip.com`, and it must be 60 characters or fewer.
- Meta description is unique and 155 characters or fewer.
- One H1, matching the primary. H2s break the page up. No hidden text.
- Visa URLs stay `/visa/<country>`. The keyword lives in the title and H1. Apply and track URLs are `noindex` and are not in the sitemap.
- `npm run build` fails if titles, descriptions, H1s, or image alts break those rules.

## Flights

| URL | Primary | Secondary |
| --- | --- | --- |
| `/` | flight booking India | cheap flights, book flights online, flights from Delhi |
| `/flights` | online flight tickets | flight routes India, cached fares |
| `/flights/cheap-flights-from-delhi` | cheap flights from Delhi | Delhi flights, DEL fares |
| `/flights/cheap-flights-from-mumbai` | cheap flights from Mumbai | Mumbai flights, BOM |
| `/flights/cheap-flights-from-bangalore` | cheap flights from Bangalore | Bengaluru flights, BLR |
| `/flights/delhi-to-dubai` | Delhi to Dubai flights | DXB, cached fare |
| `/flights/mumbai-to-london` | Mumbai to London flights | BOM LHR, long haul |
| `/flights/delhi-to-new-york` | Delhi to New York flights | JFK, EWR |
| `/flights/bengaluru-to-singapore` | Bengaluru to Singapore flights | BLR SIN |
| `/flights/delhi-to-goa` | Delhi to Goa flights | GOI, GOX |

## Visa

| URL | Primary | Secondary |
| --- | --- | --- |
| `/visa` | visa for Indians | visa services, Indian passport |
| `/visa/thailand` | Thailand visa from India | Thailand e-visa, TDAC |
| `/visa/united-arab-emirates` | UAE visa requirements India | Dubai visa, ICP, GDRFA |
| `/visa/cambodia` | Cambodia visa India | Cambodia e-visa |
| `/visa/vietnam` | Vietnam visa India | Vietnam e-visa |
| `/visa/indonesia` | Indonesia visa India | e-VOA, visa on arrival |
| `/visa/malaysia` | Malaysia visa India | MDAC, visa waiver |
| `/visa/philippines` | Philippines visa India | e-visa Philippines |
| `/visa/<other-country>` | `{Country} visa for Indians` | that country’s category. Long names use `{Country} visa India` so the title still fits. |
| `/visa/india` | India visa for foreigners | Indian e-visa for visitors |

## Hotels and holidays

| URL | Primary | Secondary |
| --- | --- | --- |
| `/hotels` | hotel booking India | Hotellook, hotel search |
| `/hotels/dubai` | hotels in Dubai | Deira, Marina, Downtown |
| `/hotels/bangkok` | best hotels in Bangkok | Sukhumvit, Silom, riverside |
| `/holidays` | holiday packages from India | holiday enquiry |
| `/holidays/thailand-tour-package` | Thailand tour package from India | Bangkok Phuket, visa |
| `/holidays/dubai-holiday-package` | Dubai holiday package | Dubai hotels, UAE visa |

## Travel Journal

The Travel Journal is English only. Page language is `en-IN`. The canonical path is `/traveljournal`. `/blog` is not a route.

| URL | Primary | Secondary |
| --- | --- | --- |
| `/traveljournal` | Travel Journal | route notes |
| `/traveljournal/cheapest-flights-delhi-to-goa` | cheapest flights Delhi to Goa | GOI GOX, when to look |
| `/traveljournal/affordable-months-fly-dubai` | affordable months to fly to Dubai | season, not a discount |
| `/traveljournal/bengaluru-singapore-when-to-book` | Bengaluru to Singapore, when to book | school holidays |
| `/traveljournal/mumbai-bangkok-long-weekend` | Mumbai to Bangkok long weekend | short trip |
| `/traveljournal/how-takeotrip-shows-fares` | how Takeotrip shows fares | cached fare, sample |

Flights, hotels, holidays, the visa directory, the seven launch country pages, and the Travel Journal each have one FAQ block. The homepage does not. Book flights FAQs sit in the flights page header. Questions are unique. Answers are 40 to 80 words. Visa answers use only the figures already stored for that country. Anything missing says to verify with the official source.

## Other public pages

Each keeps its own primary so it does not steal a commercial term: about Takeotrip, privacy, terms, affiliate disclosure, trip budget calculator, currency converter, flight tracker, corporate travel enquiry, content guide. There is no travel-agent page.
