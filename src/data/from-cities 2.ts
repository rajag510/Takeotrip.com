export type CitySearch = { code: string; label: string };

export type FromCity = {
  slug: string;
  code: string;
  name: string;
  description: string;
  blurb: string;
  fallback: string;
  searches: CitySearch[];
};

export const fromCities: FromCity[] = [
  {
    slug: 'delhi',
    code: 'DEL',
    name: 'Delhi',
    description: 'Flights from Delhi. Recent traveller prices load when the fare token is set. This page does not invent a fare.',
    blurb: 'Delhi (DEL) is a common start for domestic hops and for Gulf and further trips. Prices below appear only when Travelpayouts returns a recent fare.',
    fallback: 'If the list is empty, search Delhi to Dubai, Goa, or another city yourself. A blank list is not a fare of zero.',
    searches: [
      { code: 'DXB', label: 'Dubai' },
      { code: 'GOI', label: 'Goa' },
      { code: 'BKK', label: 'Bangkok' },
    ],
  },
  {
    slug: 'mumbai',
    code: 'BOM',
    name: 'Mumbai',
    description: 'Flights from Mumbai. Recent traveller prices when the token is set, and a search link when it is not.',
    blurb: 'Mumbai (BOM) is the usual code for flights out of the city. A recent list, when the token is set, is not a promise at payment.',
    fallback: 'If nothing is listed, open a search for Mumbai to Goa, Kochi, or Dubai. This page will not fill the gap with a sample price.',
    searches: [
      { code: 'GOI', label: 'Goa' },
      { code: 'COK', label: 'Kochi' },
      { code: 'DXB', label: 'Dubai' },
    ],
  },
  {
    slug: 'bengaluru',
    code: 'BLR',
    name: 'Bengaluru',
    description: 'Flights from Bengaluru. Recent prices from travellers, or a plain search if the fare service has no token.',
    blurb: 'Bengaluru (BLR) is the city code used here. The airport is often written as BLR on the ticket as well.',
    fallback: 'Search Bengaluru to Goa, Kochi, or Singapore if the recent-price list is empty.',
    searches: [
      { code: 'GOI', label: 'Goa' },
      { code: 'COK', label: 'Kochi' },
      { code: 'SIN', label: 'Singapore' },
    ],
  },
  {
    slug: 'chennai',
    code: 'MAA',
    name: 'Chennai',
    description: 'Flights from Chennai. The page shows recent traveller prices only when the fare token returns them.',
    blurb: 'Chennai uses the city code MAA. Southeast Asia and Sri Lanka are common next stops. This page does not rank them.',
    fallback: 'When no recent price comes back, search Chennai to Colombo, Singapore, or Hyderabad.',
    searches: [
      { code: 'CMB', label: 'Colombo' },
      { code: 'SIN', label: 'Singapore' },
      { code: 'HYD', label: 'Hyderabad' },
    ],
  },
  {
    slug: 'kolkata',
    code: 'CCU',
    name: 'Kolkata',
    description: 'Flights from Kolkata. Recent prices stay empty until the fare token returns them. No sample fare is added.',
    blurb: 'Kolkata (CCU) is the code for this page. Bangkok and other Indian cities are ordinary searches, not a priced deal.',
    fallback: 'Search Kolkata to Bangkok, Delhi, or Varanasi if the list above is empty.',
    searches: [
      { code: 'BKK', label: 'Bangkok' },
      { code: 'DEL', label: 'Delhi' },
      { code: 'VNS', label: 'Varanasi' },
    ],
  },
  {
    slug: 'hyderabad',
    code: 'HYD',
    name: 'Hyderabad',
    description: 'Flights from Hyderabad. Recent traveller prices when available. The fallback is a search, not a made-up fare.',
    blurb: 'Hyderabad (HYD) is the city code. Goa and Dubai are examples of searches people run, not a claim that one is cheaper.',
    fallback: 'If the recent list is empty, search Hyderabad to Goa, Dubai, or Bengaluru.',
    searches: [
      { code: 'GOI', label: 'Goa' },
      { code: 'DXB', label: 'Dubai' },
      { code: 'BLR', label: 'Bengaluru' },
    ],
  },
  {
    slug: 'kochi',
    code: 'COK',
    name: 'Kochi',
    description: 'Flights from Kochi. Recent prices from the fare service, with a search fallback and no invented rupee figure.',
    blurb: 'Kochi (COK) is the code on this page. Gulf and island hops are common. The visa note for that country is separate from the fare.',
    fallback: 'Search Kochi to Dubai, Malé, or Bengaluru when the recent-price list is empty.',
    searches: [
      { code: 'DXB', label: 'Dubai' },
      { code: 'MLE', label: 'Malé' },
      { code: 'BLR', label: 'Bengaluru' },
    ],
  },
  {
    slug: 'ahmedabad',
    code: 'AMD',
    name: 'Ahmedabad',
    description: 'Flights from Ahmedabad. The list is recent traveller prices or an empty state. It is not a sample fare.',
    blurb: 'Ahmedabad (AMD) connects to other Indian cities and to Dubai. This page does not call one of those the cheapest month.',
    fallback: 'Search Ahmedabad to Mumbai, Delhi, or Dubai if no recent price is listed.',
    searches: [
      { code: 'BOM', label: 'Mumbai' },
      { code: 'DEL', label: 'Delhi' },
      { code: 'DXB', label: 'Dubai' },
    ],
  },
  {
    slug: 'pune',
    code: 'PNQ',
    name: 'Pune',
    description: 'Flights from Pune. Recent prices appear only from the fare service. Otherwise use the search links.',
    blurb: 'Pune (PNQ) is a smaller start than Mumbai. The ticket airport still has to match PNQ, not BOM.',
    fallback: 'Search Pune to Goa, Delhi, or Bengaluru when the list is empty.',
    searches: [
      { code: 'GOI', label: 'Goa' },
      { code: 'DEL', label: 'Delhi' },
      { code: 'BLR', label: 'Bengaluru' },
    ],
  },
  {
    slug: 'goa',
    code: 'GOI',
    name: 'Goa',
    description: 'Flights from Goa (GOI). Recent traveller prices when the token is set. GOX is a different airport.',
    blurb: 'This page uses GOI. Manohar International is GOX. Search the code printed on your ticket. A recent price for GOI is not a price for GOX.',
    fallback: 'If the list is empty, search GOI to Delhi, Mumbai, or Bengaluru. Do not treat that as a GOX fare.',
    searches: [
      { code: 'DEL', label: 'Delhi' },
      { code: 'BOM', label: 'Mumbai' },
      { code: 'BLR', label: 'Bengaluru' },
    ],
  },
];

export function fromCityBySlug(slug: string): FromCity | undefined {
  return fromCities.find((city) => city.slug === slug);
}
