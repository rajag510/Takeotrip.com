/** Facts read from each airline's own page on 16 November 2026. No figure is added from memory. */

export const FACT_CHECKED = '16 November 2026';
export const CONFIRM_NOTE = 'Confirm with the airline before you pack or check in.';

export type BaggageCarrier = {
  id: string;
  name: string;
  region: 'India' | 'Gulf' | 'Southeast Asia';
  facts: string[];
  sourceUrl: string;
  sourceLabel: string;
};

export type CheckInCarrier = {
  id: string;
  name: string;
  window?: string;
  reporting?: string;
  notes: string[];
  webCheckInUrl: string;
  webCheckInLabel: string;
  pnrUrl?: string;
  pnrLabel?: string;
};

export const baggageCarriers: BaggageCarrier[] = [
  {
    id: 'indigo',
    name: 'IndiGo',
    region: 'India',
    sourceUrl: 'https://www.goindigo.in/baggage/baggage-allowance.html',
    sourceLabel: 'Official baggage allowance',
    facts: [
      'Hand baggage on the allowance page is one bag up to 7 kg and 115 cm (length + width + height), plus one personal article such as a purse or a small laptop bag up to 3 kg. The size row lists 55 cm × 35 cm × 25 cm for the hand bag, and 158 cm (length + width + height) for checked baggage.',
      'Domestic checked baggage is 15 kg per person, effective 1 October 2020. The same cell says Double or MultiSeats bookings get an extra 10 kg.',
      'International checked weight is by city, not one number. The page lists 20 kg for Bangkok, Bali, Kathmandu, Krabi, Male, Mauritius, and Phuket; 30 kg for Jeddah and Madinah, with the Zamzam note only on flights from those cities to India; and 30 kg for Abu Dhabi, Almaty, Amsterdam, Bahrain, Baku, Colombo, Dammam, Dhaka, Doha, Dubai, Fujairah, Guangzhou, Hanoi, Ho Chi Minh City, Hong Kong, Istanbul, Jakarta, Kuala Lumpur, Langkawi, Manchester, Muscat, Penang, Ras Al Khaimah, Riyadh, Seychelles, Sharjah, Siam Reap (spelled that way on the page), Singapore, Tashkent, and Tbilisi.',
      'The same table lists 25 kg for Nairobi, 15 kg for Jaffna, and 30 kg total for India–Kuwait, with a 158 cm size note and a separate ATR size note on that row.',
      'Codeshare rows on the same page differ: Australia codeshare hand baggage is one bag up to 7 kg, and checked baggage is 46 kg (2 pieces) ex-Australia or 30 kg (2 pieces) ex-India. EU, Africa, and US codeshare hand baggage is one bag up to 8 kg. Checked baggage is 30 kg (2 pieces) for the EU and Africa rows, and 46 kg (2 pieces) for the US row. A note under those rows says a checked piece is limited to 23 kg.',
      'Infant hand baggage is one bag up to 7 kg and 115 cm on domestic and international travel. Infant checked baggage is listed as nil. One stroller or pram per infant is allowed without charge.',
    ],
  },
  {
    id: 'air-india',
    name: 'Air India',
    region: 'India',
    sourceUrl: 'https://www.airindia.com/in/en/frequently-asked-questions/baggage.html',
    sourceLabel: 'Official baggage FAQ',
    facts: [
      'The baggage FAQ says checked allowance depends on travel class, fare family, route, and Maharaja Club status. It says the e-ticket wins if it disagrees with the baggage calculator. This guide does not state one checked kilogram figure for every Air India ticket.',
      'The same FAQ gives a standard carry-on size of 55 cm × 40 cm × 20 cm, including handles, pockets, and wheels.',
      'It says checked size can vary. In most cases each piece should not exceed 158 cm, and both pieces together should not exceed 272 cm. Business and first class may have a slightly larger size allowance.',
      'For an infant without a seat, the FAQ says checked allowance is 10 kg in Economy, 12 kg in Premium Economy, and 15 kg in Business and First. In addition to one piece of cabin baggage, personal and infant cabin items may total up to 5 kg. A child, an unaccompanied minor, or an infant on a purchased seat gets the same cabin and checked allowance as an adult on that fare.',
    ],
  },
  {
    id: 'vistara',
    name: 'Vistara',
    region: 'India',
    sourceUrl: 'https://www.airindia.com/in/en/vistara-air-india-merger-faqs.html',
    sourceLabel: 'Official Air India merger FAQ',
    facts: [
      'Air India’s merger FAQ says Vistara operated its last flight on 11 November 2024. From 12 November 2024, Vistara operations are managed by Air India, the Vistara website is unavailable, and bookings are made on the Air India website or app.',
      'The same page says former Vistara flights use an Air India number beginning with 2, such as UK 955 becoming AI 2955. It does not publish a separate Vistara baggage kilogram. Use the Air India allowance and the figure on the e-ticket.',
    ],
  },
  {
    id: 'air-india-express',
    name: 'Air India Express',
    region: 'India',
    sourceUrl: 'https://www.airindiaexpress.com/support/faqs/baggage',
    sourceLabel: 'Official baggage FAQ',
    facts: [
      'The baggage FAQ address resolves. On 16 November 2026 its answers were not in the page text we could read, so no kilogram figure is stated here.',
    ],
  },
  {
    id: 'akasa',
    name: 'Akasa Air',
    region: 'India',
    sourceUrl: 'https://www.akasaair.com/add-ons/excess-baggage',
    sourceLabel: 'Official baggage page',
    facts: [
      'The allowance table lists domestic checked baggage as 15 kg per customer, one piece, with length + width + height not over 158 cm, and not over 32 kg on that piece.',
      'The international column of the same table lists 30 kg, two pieces, with the same 158 cm and 32 kg limits.',
      'On the same page, a separate line says “International (except Phuket): Up to 2 piece 30 kgs” and “Phuket & Hanoi: 1 piece 20 kgs”. Read both and confirm which row is on your ticket.',
      'Hand baggage in that table is one handbag up to 7 kg and 115 cm, for domestic and international.',
    ],
  },
  {
    id: 'spicejet',
    name: 'SpiceJet',
    region: 'India',
    sourceUrl: 'https://corporate.spicejet.com/baggage.aspx',
    sourceLabel: 'Official baggage page',
    facts: [
      'Hand baggage is one piece up to 7 kg, and that 7 kg includes a laptop bag, purse, or duty-free bag. The page says an additional duty-free shopping bag applies only on international flights.',
      'Hand baggage size is 55 cm × 35 cm × 25 cm (115 cm) on Boeing flights and 50 cm × 35 cm × 23 cm (108 cm) on Q400 flights.',
      'Domestic checked baggage is one piece up to 15 kg.',
      'International checked baggage is two pieces: 20 kg total for Bangkok, Kathmandu, and Phuket; 30 kg total for Dubai, Sharjah, Fujairah, and Jeddah, with an extra 5 litres of Zamzam water from Jeddah to India; and 30 kg total for international-to-international connections via India on SpiceJet.',
      'Passengers on the same PNR can combine checked baggage, provided each bag does not exceed 32 kg.',
    ],
  },
  {
    id: 'emirates',
    name: 'Emirates',
    region: 'Gulf',
    sourceUrl: 'https://www.emirates.com/in/english/before-you-fly/baggage/checked-baggage/',
    sourceLabel: 'Official checked baggage',
    facts: [
      'The India cabin-baggage page lists Economy at 7 kg, with carry-on dimensions not over 55 × 38 × 22 cm. Premium Economy is 10 kg at the same dimensions. Business and First list a 7 kg carry-on plus a 7 kg briefcase or garment bag. The briefcase may not exceed 45 × 35 × 20 cm, the handbag 55 × 38 × 22 cm, and the garment bag 20 cm thick when folded.',
      'For customers boarding in India, that cabin page allows one piece of carry-on whose size may not exceed 115 cm (length + width + height). It says this India rule applies to Economy and Premium Economy only.',
      'Checked allowance on the checked-baggage page depends on weight concept or piece concept, the route, the fare brand, and the cabin. Weight concept applies to most routes. Piece concept applies to flights to and from the Americas and Africa, including flights into Africa for tickets issued on or after 9 August 2021.',
      'On the weight-concept table, Economy is 20 kg on Special, 25 kg on Saver, 30 kg on Flex, and 35 kg on Flex Plus. The Saver cell has extra notes: 30 kg for journeys originating in Australia or New Zealand on tickets issued on or after 26 November 2019, and 30 kg for journeys originating in Europe to Australia or New Zealand on tickets issued on or after 5 July 2024. Premium Economy is 35 kg, Business 40 kg, and First 50 kg. Each bag must not weigh more than 32 kg. Total dimensions of each bag should not exceed 203 cm.',
      'On the piece-concept table for the Americas and Africa, Economy Special is one piece up to 23 kg, and Economy Saver, Flex, and Flex Plus are two pieces up to 23 kg each. A separate table covers flights within the Americas and between the US and Europe. Read that table if it is your route. This guide does not collapse those rows into one number.',
    ],
  },
  {
    id: 'qatar',
    name: 'Qatar Airways',
    region: 'Gulf',
    sourceUrl: 'https://www.qatarairways.com/en/baggage/allowance.html',
    sourceLabel: 'Official baggage allowance',
    facts: [
      'The allowance page says checked baggage is included, and the number and weight vary by route and cabin. Economy carry-on is 1 piece up to 7 kg. For flights to or from Brazil, Economy customers can carry one piece up to 10 kg.',
      'Economy checked baggage to or from Africa or the Americas is 1 piece up to 23 kg on Economy Lite, and 2 pieces up to 23 kg each on Classic, Convenience, and Comfort. For other destinations the same table lists 20 kg, 25 kg, 30 kg, and 35 kg for those four fare types. The page says exceptions apply for certain routes and that the booking confirmation wins.',
      'Carry-on dimensions must not exceed 50 cm × 37 cm × 25 cm. A laptop carried as a separate bag counts as carry-on. Checked baggage to or from Africa or the Americas should not exceed 158 cm total. Other routes should not exceed 300 cm total. A single checked piece cannot exceed 32 kg.',
    ],
  },
  {
    id: 'etihad',
    name: 'Etihad',
    region: 'Gulf',
    sourceUrl: 'https://www.etihad.com/en-in/fly-etihad/baggage',
    sourceLabel: 'Official baggage page',
    facts: [
      'The baggage page we read does not state one free cabin weight or one free checked weight. It tells you to check the allowance for your ticket and points to a calculator. Extra-baggage prices on that page are not copied here.',
    ],
  },
  {
    id: 'singapore',
    name: 'Singapore Airlines',
    region: 'Southeast Asia',
    sourceUrl: 'https://www.singaporeair.com/en_UK/in/travel-info/baggage/checked-baggage/',
    sourceLabel: 'Official checked baggage',
    facts: [
      'The cabin page allows 2 pieces up to 7 kg each in Suites, First, and Business, and 1 piece up to 7 kg in Premium Economy and Economy. The sum of length, width, and height of each piece should not exceed 115 cm.',
      'One extra personal item may be carried free, including a handbag, camera bag, document bag, or laptop bag. If that item’s length + width + height exceeds 80 cm, or if it is larger than 40 × 30 × 10 cm where that limit is stated, it counts as cabin baggage.',
      'Checked baggage uses the weight concept except to and from Canada and the USA. Economy Flexi (Y, B, E) and Standard (M, H, W) are 30 kg. Economy Value (Q, N) and Lite (V, K) are 25 kg. Premium Economy is 35 kg, Business 40 kg, and Suites and First 50 kg. Each checked bag cannot exceed 32 kg. KrisFlyer and PPS extras on that table apply only to Singapore Airlines-operated flights.',
      'To and from Canada and the USA, Economy is 2 pieces up to 23 kg each. The sum of length, width, and height of each checked bag must not exceed 158 cm. The ticket shows the allowance if the itinerary is mixed-cabin or the first carrier is not Singapore Airlines.',
    ],
  },
  {
    id: 'malaysia',
    name: 'Malaysia Airlines',
    region: 'Southeast Asia',
    sourceUrl: 'https://www.malaysiaairlines.com/hq/en/travel-info/baggage.html',
    sourceLabel: 'Official baggage page',
    facts: [
      'The allowance address returned a page that asks for JavaScript and did not include a kilogram figure in the text we could read. No allowance is stated here.',
    ],
  },
];

export const checkInCarriers: CheckInCarrier[] = [
  {
    id: 'indigo',
    name: 'IndiGo',
    webCheckInUrl: 'https://www.goindigo.in/web-check-in.html',
    webCheckInLabel: 'Official web check-in',
    window: 'Web check-in is available from 48 hours to 60 minutes before a domestic departure, and from 24 hours to 75 minutes before an international departure.',
    reporting: 'The same page says airport check-in counters are available up to 60 minutes before a domestic departure and up to 75 minutes before an international departure. It does not state a separate “arrive at the airport” hour.',
    notes: [
      'The page says personalised check-in assistance at the airport applies only to codeshare bookings.',
      'Manage Booking on the IndiGo site asks for the PNR or booking reference and the last name or email. A separate retrieve-booking address did not return readable text on this check, so the link above is the page we could read.',
    ],
  },
  {
    id: 'air-india',
    name: 'Air India',
    webCheckInUrl: 'https://www.airindia.com/in/en/manage/web-checkin.html',
    webCheckInLabel: 'Official web check-in',
    window: 'You can check in 48 hours in advance, up to 2 hours before an international flight and 1 hour before a domestic flight.',
    notes: [
      'The page says domestic travellers get a printable boarding card and international guests get a confirmation slip. Web check-in is not available for codeshare flights.',
      'A separate manage-booking address did not return readable text on this check. Use the web check-in page, which is the official online check-in we could read.',
    ],
  },
  {
    id: 'air-india-express',
    name: 'Air India Express',
    webCheckInUrl: 'https://www.airindiaexpress.com/checkin',
    webCheckInLabel: 'Official web check-in',
    notes: [
      'The check-in address resolves. On 16 November 2026 the timing was not in the page text we could read, so no window or reporting time is stated here.',
    ],
  },
  {
    id: 'akasa',
    name: 'Akasa Air',
    webCheckInUrl: 'https://www.akasaair.com/check-in/web-check-in',
    webCheckInLabel: 'Official web check-in',
    pnrUrl: 'https://www.akasaair.com/manage-booking',
    pnrLabel: 'Official manage booking',
    window: 'Web check-in is available from 48 hours up to 1 hour before departure for domestic and international flights. You need the PNR or booking reference and the last name as on the e-ticket.',
    reporting: 'For international flights, an e-boarding pass is not emailed. The guest must go to the airport check-in counter for document checks, and a physical boarding pass is issued there. The page does not state a separate arrival hour.',
    notes: [
      'Web check-in is not offered for unaccompanied minors, guests who need a wheelchair, or guests travelling with pets.',
    ],
  },
  {
    id: 'spicejet',
    name: 'SpiceJet',
    webCheckInUrl: 'https://www.spicejet.com/WebCheckIn.aspx',
    webCheckInLabel: 'Official web check-in',
    pnrUrl: 'https://www.spicejet.com/retrievebooking.aspx',
    pnrLabel: 'Official retrieve booking',
    notes: [
      'Both addresses are on spicejet.com and responded on this check. Their copy is loaded by script, so this guide does not quote a check-in window or an airport reporting time.',
    ],
  },
  {
    id: 'emirates',
    name: 'Emirates',
    webCheckInUrl: 'https://www.emirates.com/in/english/manage-booking/online-check-in/',
    webCheckInLabel: 'Official online check-in',
    pnrUrl: 'https://www.emirates.com/in/english/manage-booking/online-check-in/',
    pnrLabel: 'Same page: retrieve booking with the reference',
    window: 'Online check-in is available from 48 hours until 90 minutes before departure.',
    reporting: 'The same page says that at most airports you need to arrive 3 hours before departure, and that it can be up to 4 hours at some airports, so you should check the ticket. It says to go through passport control and security no later than 90 minutes before departure. Be ready at the gate 60 minutes before departure in Premium Economy or Economy, and 45 minutes before departure in First or Business. If you depart from Dubai, bag drop can be 24 hours before departure, or 12 hours before departure when flying to the US.',
    notes: [],
  },
  {
    id: 'qatar',
    name: 'Qatar Airways',
    webCheckInUrl: 'https://www.qatarairways.com/en/baggage/allowance.html',
    webCheckInLabel: 'Allowance page, which points to Manage booking',
    notes: [
      'The allowance page says you can see your baggage in Manage booking on qatarairways.com. A check-in window was not in the text we read, so none is stated here. The link is the official page we could verify, not a separate check-in form.',
    ],
  },
  {
    id: 'singapore',
    name: 'Singapore Airlines',
    webCheckInUrl: 'https://www.singaporeair.com/en_UK/in/travel-info/baggage/checked-baggage/',
    webCheckInLabel: 'Checked baggage page',
    notes: [
      'The checked-baggage page says to check in before the counter closes and links to counter timings. That timings page was not readable as a single clock time on this check, so no window or reporting hour is quoted.',
    ],
  },
];
