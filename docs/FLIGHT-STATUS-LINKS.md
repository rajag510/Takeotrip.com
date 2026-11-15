# Flight status links

Checked on 11 November 2026. Takeotrip does not call a status API. A query parameter is used only when that airline's own page or script was seen to read it. `fills date` is no for every airline below.

| Airline | Code | URL opened | Prefill | Evidence |
| --- | --- | --- | --- | --- |
| Air India | AI | `https://www.airindia.com/in/en/manage/flight-status.html` | No | The official page says status is available only for two days before and after the current date, so the form limits the date to that window. The page text does not document a flight-number query. Chrome on this machine could not load the host (`ERR_HTTP2_PROTOCOL_ERROR`), so no parameter was guessed. |
| IndiGo | 6E | `https://www.goindigo.in/check-flight-status.html` | No | The public page describes entering a PNR or flight number and a travel date in the form. A direct browser request from this machine returned Access Denied, and the fetched page does not document a query parameter. |
| Air India Express | IX | `https://www.airindiaexpress.com/flight-status?flightCode=2341` | Flight number yes. Date no. | Opening that address left `#flight-number-field` with value `2341`. Their script initialises the flight-number state from `flightCode`. `travelDate` is read and not applied to the date control, which starts as `today`. |
| Akasa Air | QP | `https://www.akasaair.com/flight-status` | No | The flight-number input is `name="flightNumber"`. Loading `?flightNumber=2341` left that input empty. The flight-status bundle does not read `location.search`. |
| SpiceJet | SG | `https://www.spicejet.com/FlightStatus.aspx?flightNo=8161` | Flight number yes, in their script. Date no. | `main48a338982be7bfb1c18e.chunk.js` sets the flight-number state from `queryParams(location.search).flightNo`. The same script's date choices are Yesterday, Today, and Tomorrow, so the form allows only that window. The date is not read from the query. Headless Chrome did not paint the React root, so the number is also shown for copying. |
| AirAsia | AK | `https://www.airasia.com/flightstatus/en/gb` | No | The URL returned HTTP 200 and the title "Check flight status - Keep track of your flight \| AirAsia". No query parameter was verified, so none is added. |

Not added, because this check did not confirm an official status URL: Emirates (the status path returned 200 without a readable title), Qatar Airways (timeout), Etihad (timeout), Singapore Airlines (404), Thai Airways (403), Malaysia Airlines (404).

A later server function may read `AERODATABOX_KEY` and return an in-page status. `liveFlightStatus()` returns null and does not call that host or Flightradar24.
