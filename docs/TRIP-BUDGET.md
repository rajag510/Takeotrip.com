# Trip budget assumptions

The calculator at `/trip-budget-calculator` is a planning form. It is not a quote.

- Flight: the first result from `/api/flights` for one adult, round trip, in INR. If that result is `source: sample`, the page says sample and does not call it a cached fare. The amount is multiplied by the number of travellers. The box stays editable.
- Hotel, food, and local transport start as round illustrative numbers in `STYLE_DEFAULTS` in `src/lib/budget.ts` (budget, mid, premium). They are not surveyed city prices and not hotel quotes. The traveller can type over them.
- Hotel is per room per night. The room count starts at one room for every two travellers, rounded up, and can be edited.
- Food and local transport are per person per night, using the number of nights between the two dates. The return date is not an extra day.
- There is no automatic buffer or tax.
- The destination total uses European Central Bank reference rates from `/api/fx`. If that currency is missing, only the rupee total is shown.
- Flight search uses `subid=takeotrip-budget`. Hotel search opens the existing Hotellook handoff with the same subid. The marker stays on the server.
