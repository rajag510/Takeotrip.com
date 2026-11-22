export type RouteGuide = {
  slug: string;
  origin: string;
  destination: string;
  lang: 'en';
  title: string;
  description: string;
  kicker: string;
  paragraphs: string[];
  seasons: { name: string; text: string }[];
  tips: string[];
  relatedPosts: string[];
  image?: string;
};

export const routes: RouteGuide[] = [
  {
    slug: 'delhi-to-dubai',
    origin: 'DEL',
    destination: 'DXB',
    lang: 'en',
    image: 'dubai',
    title: 'Delhi to Dubai flights',
    description: 'How to read cached Delhi–Dubai fares, when the city is busiest, and what to confirm before you book.',
    kicker: 'DEL · DXB',
    relatedPosts: ['affordable-months-fly-dubai'],
    paragraphs: [
      'Delhi to Dubai is one of the most searched international hops from India. Takeotrip.com shows recent cached fares for the city pair and sends you to Aviasales to book. The figure on the card is not a live checkout price.',
      'Winter, roughly November to March, is the comfortable season and also the busy one. May to September is very hot. That does not mean a fixed discount. Search the dates you can actually fly.',
      'Entry rules for Indian passports change. Confirm the current visit visa on the official UAE site before you pay.',
    ],
    seasons: [
      { name: 'Nov–Mar', text: 'Pleasant weather and fuller flights around holidays and long weekends.' },
      { name: 'May–Sep', text: 'Extreme heat. Useful if your dates are flexible, not a promise of a cheaper fare.' },
    ],
    tips: ['Compare DXB with SHJ if your hotel is north of the city.', 'Check baggage on the fare you click. Low fares are often cabin-bag only.'],
  },
  {
    slug: 'mumbai-to-london',
    origin: 'BOM',
    destination: 'LON',
    lang: 'en',
    image: 'london',
    title: 'Mumbai to London flights',
    description: 'Cached Mumbai–London fares, what LON covers, and why a single “cheapest month” is the wrong promise.',
    kicker: 'BOM · LON',
    relatedPosts: ['how-takeotrip-shows-fares'],
    paragraphs: [
      'London on this page uses the city code LON, so a cached fare may be Heathrow, Gatwick, or another London airport. Read the airport on the booking page before you commit.',
      'School holidays and December fill seats. Searching six to ten weeks out is a habit, not a rule that always wins. Festival dates and sales can invert it.',
      'We do not publish an average Mumbai–London fare. Open the cards for the cached number, and treat it as something that can move.',
    ],
    seasons: [
      { name: 'Dec–Jan', text: 'Holiday demand. Book earlier if your dates are fixed.' },
      { name: 'Shoulder months', text: 'Worth searching. Do not assume they are automatically cheaper.' },
    ],
    tips: ['Confirm which London airport the fare uses.', 'A one-stop ticket can beat a nonstop and still cost you a night of sleep. Price that in.'],
  },
  {
    slug: 'delhi-to-new-york',
    origin: 'DEL',
    destination: 'NYC',
    lang: 'en',
    image: 'newyork',
    title: 'Delhi to New York flights',
    description: 'Cached Delhi–New York fares. NYC covers more than one airport. No invented averages.',
    kicker: 'DEL · NYC',
    relatedPosts: ['how-takeotrip-shows-fares'],
    paragraphs: [
      'New York is a long flight from Delhi, usually with one stop. The city code NYC can mean JFK, Newark, or LaGuardia. The card will not hide that if the booking link shows a specific airport.',
      'Summer and the Christmas fortnight are busy. We will not claim a percentage saving for booking on a particular weekday.',
      'US entry rules are yours to confirm on the official travel.state.gov site. This page does not issue visas or ESTA advice as a decision.',
    ],
    seasons: [
      { name: 'Jun–Aug', text: 'Peak leisure travel. Fixed dates need an earlier search.' },
      { name: 'Jan–Feb', text: 'Cold in the city. Fares are a search, not a season slogan.' },
    ],
    tips: ['Check the layover length on one-stop tickets.', 'Compare JFK and EWR against where you are staying.'],
  },
  {
    slug: 'bengaluru-to-singapore',
    origin: 'BLR',
    destination: 'SIN',
    lang: 'en',
    image: 'singapore',
    title: 'Bengaluru to Singapore flights',
    description: 'Cached Bengaluru–Singapore fares and a reminder to check the visa on ICA’s site.',
    kicker: 'BLR · SIN',
    relatedPosts: ['bengaluru-singapore-when-to-book'],
    paragraphs: [
      'Singapore is a short-haul favourite from Bengaluru. The flight is often direct. Cached fares still move, especially around school holidays and the year-end break.',
      'Indian passport holders should read the current entry rules on the Immigration & Checkpoints Authority site. Do not rely on a blog for a visa decision.',
      'Changi is built for a short connection. If you are staying, the east coast and the civic district are easy on the MRT. This is a fare page, not a full guide.',
    ],
    seasons: [
      { name: 'Year-round', text: 'Humid. Rain is common. Pack for it rather than chasing a dry month.' },
      { name: 'School breaks', text: 'Seats go faster when Indian school holidays line up with Singapore’s.' },
    ],
    tips: ['Look at the fare rules for date changes.', 'A morning arrival leaves you a usable first day.'],
  },
  {
    slug: 'delhi-to-goa',
    origin: 'DEL',
    destination: 'GOI',
    lang: 'en',
    title: 'Delhi to Goa flights',
    description: 'Cached Delhi–Goa fares, the difference between GOI and GOX, and season notes without fake price drops.',
    kicker: 'DEL · GOI',
    relatedPosts: ['cheapest-flights-delhi-to-goa'],
    paragraphs: [
      'Goa from Delhi is a weekend route and a holiday route. GOI is Dabolim. GOX is Mopa, in the north. A cheap fare into the wrong airport can cost you a long cab.',
      'October to February is the busy beach season. June to September is the monsoon. Fewer beach days, not a guaranteed cheaper ticket.',
      'Use the cards for the cached fare. We do not print an average price on this page.',
    ],
    seasons: [
      { name: 'Oct–Feb', text: 'Peak leisure. Diwali, Christmas, and New Year fill aircraft.' },
      { name: 'Jun–Sep', text: 'Monsoon. Search it if you can live with rain.' },
    ],
    tips: ['Match the airport to the beach you want.', 'Late-night arrivals still need a ride. Price that in.'],
  },
  {
    slug: 'mumbai-to-bangkok',
    origin: 'BOM',
    destination: 'BKK',
    lang: 'en',
    title: 'Mumbai to Bangkok flights',
    description: 'Cached Mumbai–Bangkok fares. BKK is Suvarnabhumi. Confirm the Thailand entry rule before you pay.',
    kicker: 'BOM · BKK',
    relatedPosts: ['mumbai-bangkok-long-weekend'],
    paragraphs: [
      'Mumbai to Bangkok is a short international hop. The code BKK is Suvarnabhumi. Don Mueang is DMK, and a fare into the other airport can change the taxi.',
      'The card shows a cached fare for the dates on this page. It is not a live checkout price and it is not an average.',
    ],
    seasons: [
      { name: 'Nov–Feb', text: 'Cooler and busier. Search the dates you can fly.' },
      { name: 'Apr–May', text: 'Hot. Not a promise of a lower fare.' },
    ],
    tips: ['Read which Bangkok airport the ticket uses.', 'Check the Thailand visa note if your stay is longer than the exemption.'],
  },
  {
    slug: 'delhi-to-bangkok',
    origin: 'DEL',
    destination: 'BKK',
    lang: 'en',
    title: 'Delhi to Bangkok flights',
    description: 'Cached Delhi–Bangkok fares into BKK. The number can change before you pay on Aviasales.',
    kicker: 'DEL · BKK',
    relatedPosts: ['mumbai-bangkok-long-weekend'],
    paragraphs: [
      'Delhi to Bangkok uses BKK for Suvarnabhumi on this page. Cached fares move around holidays. We do not print an average.',
      'A short stay may fall under a visa exemption. Read the Thailand page before you lock a non-refundable ticket.',
    ],
    seasons: [
      { name: 'Cool months', text: 'November to February is the more comfortable window, and seats fill.' },
      { name: 'Hot months', text: 'April and May are hot. Search them if the dates suit you.' },
    ],
    tips: ['Confirm BKK versus DMK on the booking page.', 'Layover length matters more than a small fare gap.'],
  },
  {
    slug: 'mumbai-to-dubai',
    origin: 'BOM',
    destination: 'DXB',
    lang: 'en',
    image: 'dubai',
    title: 'Mumbai to Dubai flights',
    description: 'Cached Mumbai–Dubai fares. DXB is the main airport. Confirm the UAE visa before you pay.',
    kicker: 'BOM · DXB',
    relatedPosts: ['affordable-months-fly-dubai'],
    paragraphs: [
      'Mumbai to Dubai is a busy evening route. The card is a cached fare, not a live price.',
      'Winter is more comfortable and often busier. Heat from May to September is not a discount.',
    ],
    seasons: [
      { name: 'Nov–Mar', text: 'Cooler weather and fuller flights.' },
      { name: 'May–Sep', text: 'Very hot. Search your real dates.' },
    ],
    tips: ['Compare DXB and SHJ only if you know which side of the city you need.', 'Check the UAE visa page before a non-refundable ticket.'],
  },
  {
    slug: 'delhi-to-kuala-lumpur',
    origin: 'DEL',
    destination: 'KUL',
    lang: 'en',
    title: 'Delhi to Kuala Lumpur flights',
    description: 'Cached Delhi–Kuala Lumpur fares into KUL. No invented average. Confirm entry rules before you book.',
    kicker: 'DEL · KUL',
    relatedPosts: [],
    paragraphs: [
      'Delhi to Kuala Lumpur is usually one stop or a longer direct, depending on the day. KUL is the main airport. The fare on the card is cached.',
      'We do not claim a cheapest month. Search the dates you can travel.',
    ],
    seasons: [
      { name: 'Year-round', text: 'Humid, with heavier rain in some months. Pack for it.' },
      { name: 'Holiday weeks', text: 'Indian holiday weeks fill seats. Search earlier if the dates are fixed.' },
    ],
    tips: ['Read the layover if the fare is one stop.', 'Confirm the Malaysia entry rule for an Indian passport.'],
  },
];

export const popularRouteSlugs = [
  'delhi-to-dubai',
  'mumbai-to-bangkok',
  'delhi-to-bangkok',
  'bengaluru-to-singapore',
  'mumbai-to-dubai',
  'delhi-to-kuala-lumpur',
] as const;

export function routeBySlug(slug: string) {
  return routes.find((route) => route.slug === slug);
}
