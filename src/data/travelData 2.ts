export interface VisaRule {
  status: 'Visa-Free' | 'Visa on Arrival' | 'e-Visa' | 'Visa Required' | 'Citizen';
  requirement?: string;
  maxStay?: string;
  notes: string;
  stayLimitDays: number;
}

export type PassportCountry = string;
export type CurrencyCode = string;

export interface DayItinerary {
  day: number;
  title: string;
  description: string;
  highlight: string;
}

export interface TravelDestination {
  id: string;
  name: string;
  country: string;
  tagline: string;
  description: string;
  lat: number;
  lng: number;
  basePriceUSD: number;
  priceUSD: number;
  distanceKm: number;
  durationDays: number;
  rating: number;
  reviewsCount: number;
  heroImage: string;
  galleryImages: string[];
  vibeTags: string[];
  slotsAvailable: number;
  featured: boolean;
  visaRules: Record<PassportCountry, VisaRule>;
  itinerary: DayItinerary[];
  seasonalWeather?: { temp: string; bestSeason: string };
}

export interface TravelBooking {
  id: string;
  destinationId: string;
  destinationName: string;
  travelerName: string;
  travelerEmail: string;
  travelerPassport: string;
  startDate: string;
  durationDays: number;
  travelersCount: number;
  cabinTier: 'Economy' | 'Premium Voyager' | 'Zero-G First Class';
  baseTotalUSD: number;
  promoCodeApplied?: string;
  finalTotalUSD: number;
  paymentType?: 'Single';
  status: 'Confirmed' | 'Pending' | 'Cancelled' | 'Refunded';
  bookingDate: string;
}

export interface PromoCode {
  code: string;
  discountPercentage: number;
  description: string;
  active: boolean;
}

export const SEED_PROMO_CODES: PromoCode[] = [
  { code: 'FLY20', discountPercentage: 20, description: '20% off all global expeditions', active: true },
  { code: 'ZEROG10', discountPercentage: 10, description: '10% special welcome savings', active: true },
  { code: 'EARTH15', discountPercentage: 15, description: '15% seasonal earth explorer credit', active: true },
];

export const DESTINATIONS: TravelDestination[] = [
  {
    id: 'kyoto-japan',
    name: 'Kyoto',
    country: 'Japan',
    tagline: 'Ancient Zen Gardens, Bamboo Groves & Starlit Shrines',
    description: 'Immerse in the timeless serenity of Japan cultural heartland. Walk through incandescent torii gates, participate in authentic tea ceremonies, and sleep in ultra-luxurious traditional ryokans with private onsens.',
    lat: 35.0116,
    lng: 135.7681,
    basePriceUSD: 2450,
    distanceKm: 9800,
    durationDays: 6,
    rating: 4.95,
    reviewsCount: 382,
    heroImage: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Zen Culture', 'Fine Dining', 'Historic Heritage', 'Tranquility'],
    slotsAvailable: 14,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: 'Up to 90 days tourism without visa', stayLimitDays: 90 },
      IN: { status: 'e-Visa', notes: 'Single-entry eVisa online available via Japan e-Visa system', stayLimitDays: 30 },
      UK: { status: 'Visa-Free', notes: 'Up to 90 days visa exemption', stayLimitDays: 90 },
      EU: { status: 'Visa-Free', notes: 'Schengen citizens exempt for 90 days', stayLimitDays: 90 },
      JP: { status: 'Citizen', notes: 'National passport holder - unrestricted', stayLimitDays: 365 },
    },
    itinerary: [
      { day: 1, title: 'Arrival & Gion Lanterns', description: 'Bullet train arrival into Kyoto Station, private transfer to Ryokan luxury suite, and evening twilight walking tour of Gion.', highlight: 'Kaiseki welcome banquet' },
      { day: 2, title: 'Fushimi Inari at Dawn', description: 'Early morning hike through 10,000 crimson torii gates before crowds arrive, followed by matcha tasting in Uji.', highlight: 'Hidden forest shrine meditation' },
      { day: 3, title: 'Arashiyama Bamboo Forest', description: 'Bespoke rickshaw voyage into Sagano bamboo forest and private traditional boat ride on the Hozu River.', highlight: 'Tenryu-ji Zen temple gardens' },
      { day: 4, title: 'Golden Pavilion & Kintsugi', description: 'VIP access to Kinkaku-ji and private pottery repair workshop guided by a master.', highlight: 'Gold-leaf repair artifact to keep' },
      { day: 5, title: 'Nara Deer Sanctuary', description: 'Short excursion to peaceful Nara parkland, bowing sika deer, and Todai-ji colossal bronze Buddha.', highlight: 'Handmade soba feast' },
      { day: 6, title: 'Farewell Tea Ceremony', description: 'Closing mind-body tea meditation in a 400-year-old teahouse overlooking maple groves.', highlight: 'Bullet train executive escort' },
    ],
  },
  {
    id: 'reykjavik-iceland',
    name: 'Reykjavik & Glaciers',
    country: 'Iceland',
    tagline: 'Aurora Borealis, Volcanic Hot Springs & Crystal Ice Caves',
    description: 'Step into an extraterrestrial realm of black volcanic sands, cascading subterranean waterfalls, and thermal lagoons tucked beneath dancing emerald auroras.',
    lat: 64.1466,
    lng: -21.9426,
    basePriceUSD: 3100,
    distanceKm: 7200,
    durationDays: 6,
    rating: 4.96,
    reviewsCount: 420,
    heroImage: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1529963183134-61a90db47eaf?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1517411032315-54ef2cb783bb?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Northern Lights', 'Thermal Springs', 'Glaciers', 'Adventure'],
    slotsAvailable: 8,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: 'Schengen area 90-day tourist exemption', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Requires standard Schengen Tourist Visa prior to departure', stayLimitDays: 90 },
      UK: { status: 'Visa-Free', notes: '90 days out of 180 in Schengen zone', stayLimitDays: 90 },
      EU: { status: 'Citizen', notes: 'Free movement within Schengen Area', stayLimitDays: 365 },
      JP: { status: 'Visa-Free', notes: '90 days visa exemption in Schengen', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Reykjavik & Sky Lagoon', description: 'Private transfer from Keflavik to luxury oceanside suite. Evening geo-thermal soak in Sky Lagoon overlooking the Atlantic.', highlight: '7-step Icelandic spa ritual' },
      { day: 2, title: 'Golden Circle & Secret Geysir', description: 'Superjeep traversal through Thingvellir rift valley, Gullfoss waterfall roaring in ice, and Strokkur geyser.', highlight: 'Private chef dinner inside greenhouse' },
      { day: 3, title: 'South Coast Black Sands', description: 'Wander under Seljalandsfoss and stroll the basalt columns of Reynisfjara black sand beach.', highlight: 'Puffin cliff overlook' },
      { day: 4, title: 'Katla Crystal Ice Cave', description: 'Modified monster-truck voyage onto Myrdalsjokull glacier to explore sapphire-blue ice formations.', highlight: 'Sub-glacial hot chocolate tasting' },
      { day: 5, title: 'Superjeep Aurora Hunt', description: 'Astronomer-guided expedition into unpolluted highland tundra to view the Aurora Borealis.', highlight: 'Highland camp bonfire under aurora' },
      { day: 6, title: 'Blue Lagoon VIP Departure', description: 'Relaxing morning soak in the Retreat Spa at the Blue Lagoon before private chauffeur airport drop.', highlight: 'Private lagoon lounge access' },
    ],
  },
  {
    id: 'amalfi-coast-italy',
    name: 'Amalfi Coast',
    country: 'Italy',
    tagline: 'Cliffside Pastel Villas, Private Yachts & Lemon Groves',
    description: 'Drift past sun-drenched limestone cliffs dotted with bougainvillea. Sip limoncello on private vintage speedboats and dine overlooking emerald Mediterranean coves.',
    lat: 40.634,
    lng: 14.6027,
    basePriceUSD: 2850,
    distanceKm: 6500,
    durationDays: 5,
    rating: 4.93,
    reviewsCount: 310,
    heroImage: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Coastal Romance', 'Yachting', 'Gastronomy', 'Scenic Cliffs'],
    slotsAvailable: 11,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: 'Schengen 90 days tourist waiver', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Requires Schengen tourist visa through Italian Embassy', stayLimitDays: 90 },
      UK: { status: 'Visa-Free', notes: '90 days out of 180 in Schengen zone', stayLimitDays: 90 },
      EU: { status: 'Citizen', notes: 'Unrestricted EU citizen access', stayLimitDays: 365 },
      JP: { status: 'Visa-Free', notes: '90 days exemption', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Arrival in Positano', description: 'Scenic helicopter transfer from Naples to cliffside boutique hotel. Sunset prosecco on private terrace.', highlight: 'Cliffside sunset dining' },
      { day: 2, title: 'Capri Yacht Expedition', description: 'Private Riva speedboat charter to the island of Capri, swimming in the Faraglioni caves.', highlight: 'Blue Grotto private entry' },
      { day: 3, title: 'Ravello Villa Gardens', description: 'Ascend to the hilltop sanctuary of Ravello, tour Villa Cimbrone and the Infinity Terrace.', highlight: 'Infinity terrace panoramic view' },
      { day: 4, title: 'Lemon Groves & Mozzarella', description: 'Exclusive visit to multi-generational family lemon farm, limoncello tasting, and fresh pasta class.', highlight: 'Handmade gnocchi masterclass' },
      { day: 5, title: 'Farewell Amalfi Departure', description: 'Morning espresso in Amalfi town square followed by executive limousine transfer to Naples.', highlight: 'Private vintage convertible ride' },
    ],
  },
  {
    id: 'patagonia-chile-argentina',
    name: 'Patagonia',
    country: 'Chile & Argentina',
    tagline: 'Granite Horns, Turquoise Glacial Fjords & Pampa Wilderness',
    description: 'Venture to the utter edge of the planet. Marvel at the dramatic granite spires of Torres del Paine, thunderous calving glaciers of Perito Moreno, and untouched wilderness.',
    lat: -51.2532,
    lng: -72.8814,
    basePriceUSD: 3600,
    distanceKm: 14200,
    durationDays: 7,
    rating: 4.97,
    reviewsCount: 265,
    heroImage: 'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1527004013197-933c4bb611b3?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Glaciers', 'Epic Trekking', 'Wild Nature', 'Pristine Wilderness'],
    slotsAvailable: 6,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: '90 days tourism visa waiver for both Chile & Argentina', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Visa required for Chile and Argentina prior to departure', stayLimitDays: 90 },
      UK: { status: 'Visa-Free', notes: '90 days visa exemption', stayLimitDays: 90 },
      EU: { status: 'Visa-Free', notes: '90 days visa exemption for EU passport holders', stayLimitDays: 90 },
      JP: { status: 'Visa-Free', notes: '90 days tourist waiver', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Punta Arenas to Torres del Paine', description: 'Private charter flight over the Magellan Strait into Torres del Paine luxury eco-dome resort.', highlight: 'Patagonian lamb asado banquet' },
      { day: 2, title: 'Mirador Las Torres Trek', description: 'Guided hike through lenga forests to the base of the iconic vertical granite towers.', highlight: 'Reflective turquoise lagoon sunrise' },
      { day: 3, title: 'Grey Glacier Ice Navigation', description: 'Catamaran cruise through iceberg-dotted Lake Grey, followed by crampon ice walk.', highlight: 'Ice climbing safe excursion' },
      { day: 4, title: 'French Valley & Horns', description: 'Trek into the heart of the massif surrounded by hanging glaciers and roaring natural avalanches.', highlight: 'Horns of Paine 360° overlook' },
      { day: 5, title: 'Cross to El Calafate', description: 'Scenic cross-border drive across the Patagonian steppe with guanaco and rhea sightings.', highlight: 'Argentine Malbec wine tasting' },
      { day: 6, title: 'Perito Moreno Glacial Calving', description: 'VIP boat voyage within safe distance of the massive 70-meter wall of ice.', highlight: 'Thunderous ice calving spectacle' },
      { day: 7, title: 'Farewell Flight Departure', description: 'Transfer to El Calafate airport with panoramic Andean flight connections.', highlight: 'Overflight of Southern Patagonian Ice Field' },
    ],
  },
  {
    id: 'bora-bora-french-polynesia',
    name: 'Bora Bora',
    country: 'French Polynesia',
    tagline: 'Overwater Bungalows, Fluorescent Lagoons & Coral Atolls',
    description: 'The pinnacle of Pacific luxury. Sleep in private overwater bungalows perched over iridescent turquoise waters, snorkel with friendly manta rays, and watch vibrant Pacific sunsets.',
    lat: -16.5004,
    lng: -151.7415,
    basePriceUSD: 4200,
    distanceKm: 12500,
    durationDays: 5,
    rating: 4.98,
    reviewsCount: 512,
    heroImage: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Overwater Luxury', 'Snorkeling', 'Private Lagoon', 'Tropical Paradise'],
    slotsAvailable: 5,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: '90 days tourism waiver for French Overseas Territories', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Short-stay visa for French Overseas Territory required', stayLimitDays: 30 },
      UK: { status: 'Visa-Free', notes: '90 days visa exemption', stayLimitDays: 90 },
      EU: { status: 'Citizen', notes: 'French / EU citizens have freedom of entry', stayLimitDays: 365 },
      JP: { status: 'Visa-Free', notes: '90 days tourist waiver', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Overwater Villa Check-in', description: 'Traditional flower garland welcome at Motu Mute airport, private mahogany boat to overwater villa.', highlight: 'Glass floor lagoon view' },
      { day: 2, title: 'Manta Ray & Coral Safari', description: 'Eco-guided private lagoon expedition swimming with stingrays and harmless blacktip reef sharks.', highlight: 'Underwater coral garden swim' },
      { day: 3, title: 'Motu Tapu Private Island', description: 'Exclusive afternoon picnic on Polynesian Queen private motu with champagne and fresh mahi-mahi.', highlight: 'Polynesian ukuele serenade' },
      { day: 4, title: 'Polynesian Monoi Deep Spa', description: 'Full-day rejuvenation using volcanic stones, fresh coconut milk, and monoi oil in open-air overwater pavilions.', highlight: 'Sunset catamaran champagne cruise' },
      { day: 5, title: 'Farewell Flight Departure', description: 'Traditional canoe breakfast delivered to bungalow balcony before private airport transfer.', highlight: 'Floating canoe breakfast' },
    ],
  },
  {
    id: 'swiss-alps-zermatt',
    name: 'Swiss Alps & Matterhorn',
    country: 'Switzerland',
    tagline: 'Snow-Capped Matterhorn, Luxury Chalets & Glacier Express',
    description: 'Crisp alpine air, majestic snowy peaks, and the epitome of Swiss hospitality. Experience world-class skiing, gourmet fondue by roaring fireplaces, and the legendary Glacier Express.',
    lat: 45.9765,
    lng: 7.7491,
    basePriceUSD: 2950,
    distanceKm: 6800,
    durationDays: 6,
    rating: 4.95,
    reviewsCount: 340,
    heroImage: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Alpine Skiing', 'Luxury Chalets', 'Matterhorn', 'Mountain Air'],
    slotsAvailable: 10,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: 'Schengen 90 days waiver', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Schengen visa required through Swiss Embassy', stayLimitDays: 90 },
      UK: { status: 'Visa-Free', notes: '90 days in Schengen area', stayLimitDays: 90 },
      EU: { status: 'Citizen', notes: 'Freedom of movement', stayLimitDays: 365 },
      JP: { status: 'Visa-Free', notes: '90 days waiver', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Zurich to Zermatt by Glacier Express', description: 'Executive panoramic rail through alpine passes into car-free Zermatt. Horse-drawn carriage to chalet.', highlight: 'Glacier Express panoramic dining' },
      { day: 2, title: 'Matterhorn Glacier Paradise', description: 'Cable car ride to Europe highest mountain station (3,883m) with views over Italian and Swiss peaks.', highlight: 'Glacier ice palace walk' },
      { day: 3, title: 'Gornergrat Railway & Fondue', description: 'Historic cogwheel railway ascent to Gornergrat viewpoint, followed by fireside artisan cheese fondue.', highlight: 'Matterhorn reflection in Riffelsee' },
      { day: 4, title: 'Heli-Skiing or Alpine Snowshoe', description: 'Private guide leading scenic off-piste powder or tranquil snowshoe trek through pine forests.', highlight: 'Alpine mountain hut gourmet lunch' },
      { day: 5, title: 'Thermal Spa & Stargazing', description: 'Indoor-outdoor saltwater infinity pool with uninterrupted views of the illuminated Matterhorn.', highlight: 'Matterhorn night star photography' },
      { day: 6, title: 'Executive Zurich Departure', description: 'Scenic first-class Swiss rail transfer to Zurich Airport.', highlight: 'Swiss chocolate workshop' },
    ],
  },
  {
    id: 'marrakech-morocco',
    name: 'Marrakech & Atlas Mountains',
    country: 'Morocco',
    tagline: 'Ornate Riads, Scented Spice Souks & Starlit Sahara Deserts',
    description: 'An intoxicating sensory tapestry of cobalt-blue architecture, fragrant orange blossoms, and vibrant labyrinthine markets transitioning into the peaceful golden dunes of the Sahara.',
    lat: 31.6295,
    lng: -7.9811,
    basePriceUSD: 2100,
    distanceKm: 7800,
    durationDays: 6,
    rating: 4.91,
    reviewsCount: 290,
    heroImage: 'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1539020140153-e479b8c22e70?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Exotic Souks', 'Palace Riads', 'Sahara Desert', 'Spiced Gastronomy'],
    slotsAvailable: 12,
    featured: true,
    visaRules: {
      US: { status: 'Visa-Free', notes: '90 days tourism visa waiver', stayLimitDays: 90 },
      IN: { status: 'e-Visa', notes: 'Online eVisa available via Access Maroc portal', stayLimitDays: 30 },
      UK: { status: 'Visa-Free', notes: '90 days visa exemption', stayLimitDays: 90 },
      EU: { status: 'Visa-Free', notes: '90 days visa exemption', stayLimitDays: 90 },
      JP: { status: 'Visa-Free', notes: '90 days exemption', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Arrival in Medina Riad', description: 'Chauffeur escort to royal heritage riad with courtyard fountain, mint tea welcome, and rooftop tagine.', highlight: 'Private hammam treatment' },
      { day: 2, title: 'Jardin Majorelle & Yves Saint Laurent', description: 'Early VIP access to Jardin Majorelle, Berber Museum, and stroll through Bahia Palace tilework.', highlight: 'Private Yves Saint Laurent museum tour' },
      { day: 3, title: 'Spice Souks & Leather Artisans', description: 'Guided culinary and craft walk through the vibrant alleys of the old souk with local master perfumers.', highlight: 'Artisan copper & leather workshops' },
      { day: 4, title: 'Atlas Mountains & Berber Village', description: '4x4 scenic drive into the High Atlas, stopping for traditional lunch in an authentic Berber homestead.', highlight: 'Tea with village elders' },
      { day: 5, title: 'Agafay Desert Luxury Camp', description: 'Late afternoon camel trek across the stone desert into a luxury glamping tent with bonfire under stars.', highlight: 'Desert stargazing & gnawa music' },
      { day: 6, title: 'Hot Air Balloon & Departure', description: 'Sunrise hot air balloon glide over Marrakech oasis followed by airport limousine escort.', highlight: 'Sunrise champagne balloon flight' },
    ],
  },
  {
    id: 'queenstown-new-zealand',
    name: 'Queenstown & Milford Sound',
    country: 'New Zealand',
    tagline: 'Dramatic Fjords, Southern Alps & Adrenaline Adventures',
    description: 'The adventure and nature capital of the world. Cruise through the thunderous mist of Milford Sound, taste world-renowned Pinot Noir, and soar above the Remarkables mountain range.',
    lat: -45.0312,
    lng: 168.6626,
    basePriceUSD: 3300,
    distanceKm: 12100,
    durationDays: 6,
    rating: 4.97,
    reviewsCount: 395,
    heroImage: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1600&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?auto=format&fit=crop&w=1200&q=80',
    ],
    vibeTags: ['Fjord Cruises', 'Wine Country', 'Adventure', 'Alpine Lakes'],
    slotsAvailable: 9,
    featured: true,
    visaRules: {
      US: { status: 'e-Visa', notes: 'Requires NZeTA electronic travel authority before boarding', stayLimitDays: 90 },
      IN: { status: 'Visa Required', notes: 'Visitor Visa required online via Immigration NZ', stayLimitDays: 90 },
      UK: { status: 'e-Visa', notes: 'Requires NZeTA authorization (valid for 6 months)', stayLimitDays: 180 },
      EU: { status: 'e-Visa', notes: 'Requires NZeTA electronic authorization', stayLimitDays: 90 },
      JP: { status: 'e-Visa', notes: 'Requires NZeTA electronic authorization', stayLimitDays: 90 },
    },
    itinerary: [
      { day: 1, title: 'Arrival on Lake Wakatipu', description: 'Scenic lakeside villa check-in. Evening historic TSS Earnslaw vintage steamship dinner cruise.', highlight: 'Lakeside gourmet dinner' },
      { day: 2, title: 'Milford Sound Helicopter Flight', description: 'Helicopter flight over Southern Alps peaks, landing directly at Milford Sound for a private catamaran cruise.', highlight: 'Glacier ice landing & fjord cruise' },
      { day: 3, title: 'Central Otago Pinot Noir Tour', description: 'Chauffeured vineyard tour through Gibbston Valley wine caves with barrel tastings and vineyard lunch.', highlight: 'Gibbston underground wine cave' },
      { day: 4, title: 'Dart River Wilderness Jet Boat', description: 'Thrilling jet boat voyage deep into Mt Aspiring National Park through turquoise braided rivers.', highlight: 'Lord of the Rings film locations' },
      { day: 5, title: 'Skyline Gondola & Onsen Hot Pools', description: 'Panoramic Gondola lunch followed by a tranquil evening soaking in cedar-lined Onsen cliffside pools.', highlight: 'Sunset cliffside onsen soak' },
      { day: 6, title: 'Farewell Flight Departure', description: 'Morning lakeside stroll and coffee before executive transfer to Queenstown Airport.', highlight: 'Remarkables mountain pass drive' },
    ],
  },
];

export const SEED_DESTINATIONS = DESTINATIONS;

DESTINATIONS.forEach((d) => {
  d.priceUSD = (d as any).priceUSD ?? d.basePriceUSD;
  if (!d.seasonalWeather) {
    d.seasonalWeather = { temp: '21°C / 70°F', bestSeason: 'Spring & Autumn' };
  }
  if (d.visaRules) {
    Object.values(d.visaRules).forEach((v) => {
      v.requirement = v.requirement ?? v.status;
      v.maxStay = v.maxStay ?? `${v.stayLimitDays} Days`;
    });
  }
});

export const SEED_BOOKINGS: TravelBooking[] = [];
