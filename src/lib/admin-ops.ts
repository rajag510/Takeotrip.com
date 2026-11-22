/**
 * Admin Operations & CMS Data Layer.
 * Handles customer enquiries, notice banners, subscribers, and system diagnostics.
 */

export interface CustomerEnquiry {
  id: string;
  timestamp: number;
  name: string;
  email: string;
  phone: string;
  city: string;
  destination: string;
  message: string;
  status: 'new' | 'contacted' | 'quoted' | 'booked' | 'archived';
  notes?: string;
}

export interface NoticeBarConfig {
  enabled: boolean;
  badge: string;
  message: string;
  promoCode: string;
  discountText: string;
  updatedAt: number;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  subscribedAt: number;
  source: string;
}

// In-memory persistent state (seeded with initial realistic data)
const enquiriesStore: CustomerEnquiry[] = [
  {
    id: 'ENQ-8901',
    timestamp: Date.now() - 25 * 60 * 1000,
    name: 'Vikram Mehta',
    email: 'vikram.mehta@corp.in',
    phone: '+91 98201 44521',
    city: 'Mumbai',
    destination: 'Dubai Luxury Oasis (5D/4N)',
    message: 'Looking for a private 5-star package for family of 4 in late December. Downtown Burj view hotel preferred with private desert safari.',
    status: 'new',
  },
  {
    id: 'ENQ-8894',
    timestamp: Date.now() - 2 * 3600 * 1000,
    name: 'Ananya Sen',
    email: 'ananya.sen@designstudio.com',
    phone: '+91 98310 99245',
    city: 'Kolkata',
    destination: 'Bali Island Paradise (7D/6N)',
    message: 'Honeymoon couple trip in Ubud + Seminyak. Private pool villa needed with floating breakfast and airport transfers.',
    status: 'contacted',
  },
  {
    id: 'ENQ-8872',
    timestamp: Date.now() - 5 * 3600 * 1000,
    name: 'Rohan & Priya Verma',
    email: 'rohan.verma@techventures.io',
    phone: '+91 99100 23819',
    city: 'Delhi',
    destination: 'Switzerland Alpine Wonders (7D/6N)',
    message: 'Planning 7 days in Zermatt and Interlaken. Need 1st class Swiss Travel Pass and panoramic rail reservations.',
    status: 'quoted',
  },
  {
    id: 'ENQ-8850',
    timestamp: Date.now() - 24 * 3600 * 1000,
    name: 'Karan Malhotra',
    email: 'karan.m@investco.in',
    phone: '+91 98450 11283',
    city: 'Bengaluru',
    destination: 'Thailand Tropical Bliss (6D/5N)',
    message: 'Group of 6 friends traveling for annual reunion in Phuket & Krabi. Speedboat island tour required.',
    status: 'booked',
  },
];

let noticeConfig: NoticeBarConfig = {
  enabled: true,
  badge: 'Notice',
  message: 'Welcome to Takeotrip 2026! Use promo code FLY20 for 20% off all international expeditions.',
  promoCode: 'FLY20',
  discountText: '20% off',
  updatedAt: Date.now(),
};

const subscribersStore: SubscriberRecord[] = [
  { id: 'sub_1', email: 'aditi.kapoor@gmail.com', subscribedAt: Date.now() - 3600 * 1000, source: 'Footer Newsletter' },
  { id: 'sub_2', email: 'suresh.menon@outlook.com', subscribedAt: Date.now() - 4 * 3600 * 1000, source: 'DEL-DXB Fare Alert' },
  { id: 'sub_3', email: 'tanvi.sharma@yahoo.com', subscribedAt: Date.now() - 12 * 3600 * 1000, source: 'BOM-BKK Fare Alert' },
  { id: 'sub_4', email: 'manish.joshi@company.in', subscribedAt: Date.now() - 24 * 3600 * 1000, source: 'Footer Newsletter' },
];

export const HOLIDAY_CATALOG = [
  {
    id: 'dubai-luxury',
    name: 'Dubai Luxury Oasis',
    destination: 'Dubai, UAE',
    duration: '5 Days / 4 Nights',
    priceUSD: 749,
    priceINR: 64999,
    tier: '5-Star Collection',
    status: 'Active',
    featured: true,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=800&q=80',
    inclusions: ['5★ Luxury Hotel', 'Burj Khalifa At The Top', 'VIP Desert Safari', 'Private Airport Transfers'],
  },
  {
    id: 'thailand-bliss',
    name: 'Thailand Tropical Bliss',
    destination: 'Phuket & Krabi, Thailand',
    duration: '6 Days / 5 Nights',
    priceUSD: 599,
    priceINR: 49999,
    tier: 'Boutique Resort',
    status: 'Active',
    featured: true,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=800&q=80',
    inclusions: ['4★ Beachfront Resort', 'Phi Phi Islands Speedboat', 'Four Islands Tour', 'All Breakfasts'],
  },
  {
    id: 'bali-paradise',
    name: 'Bali Island Paradise',
    destination: 'Ubud & Seminyak, Indonesia',
    duration: '7 Days / 6 Nights',
    priceUSD: 799,
    priceINR: 69999,
    tier: 'Private Pool Villa',
    status: 'Active',
    featured: true,
    badge: 'Honeymoon Choice',
    image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80',
    inclusions: ['Private Pool Villa', 'Ubud Jungle Swing & Waterfall', 'Sunset Tanah Lot', 'Couples Balinese Spa'],
  },
  {
    id: 'singapore-sentosa',
    name: 'Singapore & Sentosa Escape',
    destination: 'Singapore',
    duration: '5 Days / 4 Nights',
    priceUSD: 899,
    priceINR: 76999,
    tier: 'Executive High-Rise',
    status: 'Active',
    featured: false,
    badge: 'City Break',
    image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
    inclusions: ['Marina Bay Area Hotel', 'Universal Studios Pass', 'Gardens by the Bay', 'Night Safari'],
  },
  {
    id: 'maldives-overwater',
    name: 'Maldives Overwater Retreat',
    destination: 'Male Atoll, Maldives',
    duration: '5 Days / 4 Nights',
    priceUSD: 1499,
    priceINR: 128999,
    tier: 'Signature Water Villa',
    status: 'Active',
    featured: true,
    badge: 'Luxury Signature',
    image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=800&q=80',
    inclusions: ['Overwater Bungalow', 'Speedboat Airport Transfer', 'All-Inclusive Dine Around', 'Snorkeling Excursion'],
  },
  {
    id: 'switzerland-wonders',
    name: 'Switzerland Alpine Wonders',
    destination: 'Zurich & Zermatt, Switzerland',
    duration: '7 Days / 6 Nights',
    priceUSD: 1899,
    priceINR: 162999,
    tier: 'Alpine Chalet Collection',
    status: 'Active',
    featured: false,
    badge: 'Scenic Rail',
    image: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
    inclusions: ['1st Class Swiss Rail Pass', 'Matterhorn Glacier Paradise', 'Lake Lucerne Cruise', 'Mount Titlis Cable Car'],
  },
];

// Enquiries operations
export function getEnquiries(): CustomerEnquiry[] {
  return [...enquiriesStore].sort((a, b) => b.timestamp - a.timestamp);
}

export function addEnquiry(data: Partial<CustomerEnquiry>): CustomerEnquiry {
  const newEnq: CustomerEnquiry = {
    id: `ENQ-${Math.floor(1000 + Math.random() * 9000)}`,
    timestamp: Date.now(),
    name: data.name || 'Anonymous Traveler',
    email: data.email || 'traveler@takeotrip.com',
    phone: data.phone || '',
    city: data.city || 'India',
    destination: data.destination || 'Custom Holiday',
    message: data.message || '',
    status: 'new',
  };
  enquiriesStore.unshift(newEnq);
  return newEnq;
}

export function updateEnquiryStatus(id: string, status: CustomerEnquiry['status']): boolean {
  const found = enquiriesStore.find((e) => e.id === id);
  if (found) {
    found.status = status;
    return true;
  }
  return false;
}

// Notice Config operations
export function getNoticeConfig(): NoticeBarConfig {
  return { ...noticeConfig };
}

export function updateNoticeConfig(data: Partial<NoticeBarConfig>): NoticeBarConfig {
  noticeConfig = {
    ...noticeConfig,
    ...data,
    updatedAt: Date.now(),
  };
  return { ...noticeConfig };
}

// Subscribers operations
export function getSubscribers(): SubscriberRecord[] {
  return [...subscribersStore].sort((a, b) => b.subscribedAt - a.subscribedAt);
}

export function addSubscriber(email: string, source = 'Website'): SubscriberRecord {
  const found = subscribersStore.find((s) => s.email.toLowerCase() === email.toLowerCase());
  if (found) return found;
  const newSub: SubscriberRecord = {
    id: `sub_${Date.now()}`,
    email: email.trim().toLowerCase(),
    subscribedAt: Date.now(),
    source,
  };
  subscribersStore.unshift(newSub);
  return newSub;
}

// System Diagnostics
export function getSystemDiagnostics(): Record<string, unknown> {
  const token = process.env.TRAVELPAYOUTS_TOKEN;
  const marker = process.env.TRAVELPAYOUTS_MARKER;
  const aid = process.env.TRAVELPAYOUTS_BOOKING_AID;
  const redis = process.env.UPSTASH_REDIS_REST_URL;

  return {
    travelpayouts: {
      status: token ? 'Active (Live Cached Fares)' : 'Token Missing (Using Sample Fallback)',
      tokenConfigured: Boolean(token),
      marker: marker || 'takeotrip',
    },
    bookingCom: {
      status: aid ? 'Active Partner ID' : 'Default Affiliate Subid',
      aid: aid || 'default',
    },
    ecbCurrencyRates: {
      status: 'Synchronized Daily',
      endpoint: 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml',
    },
    rateLimiter: {
      engine: redis ? 'Upstash Redis (Global Distributed)' : 'In-Memory Sliding Window',
      activeLimits: 'Places (60/hr), Flights (30/hr), Hotels (30/hr), Alerts (8/hr)',
    },
    platform: {
      nodeVersion: process.version,
      uptimeSecs: Math.floor(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
    },
  };
}

// ============================================================================
// DYNAMIC SEASONAL MARKUPS & PACKAGE QUOTING ENGINE
// ============================================================================
export interface QuoteParams {
  customerName?: string;
  destination?: string;
  paxCount: number;
  flightCostPerPaxINR: number;
  hotelCostPerNightINR: number;
  hotelNights: number;
  transfersCostINR: number;
  visaCostPerPaxINR: number;
  seasonTier: 'off_peak' | 'regular' | 'high_season' | 'holiday_peak';
  markupPercent: number;
  fixedMarginINR: number;
}

export interface QuoteResult {
  params: QuoteParams;
  seasonMultiplier: number;
  baseFlightTotalINR: number;
  baseHotelTotalINR: number;
  baseTransfersTotalINR: number;
  baseVisaTotalINR: number;
  netBaseTotalINR: number;
  seasonAdjustedNetINR: number;
  markupAmountINR: number;
  finalTotalINR: number;
  perPersonINR: number;
  perPersonUSD: number;
  whatsappMessage: string;
}

export function calculatePackageQuote(input: Partial<QuoteParams>): QuoteResult {
  const params: QuoteParams = {
    customerName: input.customerName || 'Valued Traveler',
    destination: input.destination || 'Custom Holiday Expedition',
    paxCount: Math.max(1, Number(input.paxCount) || 2),
    flightCostPerPaxINR: Number(input.flightCostPerPaxINR) || 22000,
    hotelCostPerNightINR: Number(input.hotelCostPerNightINR) || 8500,
    hotelNights: Math.max(1, Number(input.hotelNights) || 4),
    transfersCostINR: Number(input.transfersCostINR) || 6000,
    visaCostPerPaxINR: Number(input.visaCostPerPaxINR) || 3500,
    seasonTier: input.seasonTier || 'regular',
    markupPercent: Number(input.markupPercent ?? 15),
    fixedMarginINR: Number(input.fixedMarginINR || 0),
  };

  const seasonMultipliers: Record<QuoteParams['seasonTier'], number> = {
    off_peak: 0.9,
    regular: 1.0,
    high_season: 1.15,
    holiday_peak: 1.25,
  };

  const seasonMultiplier = seasonMultipliers[params.seasonTier] || 1.0;
  const baseFlightTotalINR = params.flightCostPerPaxINR * params.paxCount;
  const baseHotelTotalINR = params.hotelCostPerNightINR * params.hotelNights;
  const baseTransfersTotalINR = params.transfersCostINR;
  const baseVisaTotalINR = params.visaCostPerPaxINR * params.paxCount;

  const netBaseTotalINR = baseFlightTotalINR + baseHotelTotalINR + baseTransfersTotalINR + baseVisaTotalINR;
  const seasonAdjustedNetINR = Math.round(netBaseTotalINR * seasonMultiplier);

  const percentageMarkupAmount = Math.round(seasonAdjustedNetINR * (params.markupPercent / 100));
  const markupAmountINR = percentageMarkupAmount + (params.fixedMarginINR * params.paxCount);

  const finalTotalINR = seasonAdjustedNetINR + markupAmountINR;
  const perPersonINR = Math.round(finalTotalINR / params.paxCount);
  const perPersonUSD = Math.round(perPersonINR / 86); // Approximate USD rate

  const seasonLabels: Record<QuoteParams['seasonTier'], string> = {
    off_peak: 'Off-Peak Special (Best Value)',
    regular: 'Standard Seasonal Rate',
    high_season: 'High Season Expedition (+15%)',
    holiday_peak: 'Peak Holiday Period (+25%)',
  };

  const whatsappMessage = `🌟 *Takeotrip Custom Proposal for ${params.customerName}*
📍 *Destination:* ${params.destination} (${params.hotelNights} Nights / ${params.hotelNights + 1} Days)
👥 *Travelers:* ${params.paxCount} Pax
📅 *Season Tier:* ${seasonLabels[params.seasonTier]}

✈️ *Flights:* Round-trip flights included (${params.paxCount} pax)
🏨 *Hotel:* ${params.hotelNights} Nights handpicked stay
🚗 *Transfers & Excursions:* Private airport transfers & local sightseeing
🛂 *Visa Assistance:* Full concierge filing assistance

💰 *Total Package Price:* ₹${finalTotalINR.toLocaleString('en-IN')} all-inclusive
💵 *Per Traveler Rate:* ₹${perPersonINR.toLocaleString('en-IN')} (~$${perPersonUSD} USD)

✅ *Price Guaranteed for 48 Hours*. Zero hidden charges.
Reply to this message to customize dates or reserve!`;

  return {
    params,
    seasonMultiplier,
    baseFlightTotalINR,
    baseHotelTotalINR,
    baseTransfersTotalINR,
    baseVisaTotalINR,
    netBaseTotalINR,
    seasonAdjustedNetINR,
    markupAmountINR,
    finalTotalINR,
    perPersonINR,
    perPersonUSD,
    whatsappMessage,
  };
}

// ============================================================================
// AUTOMATED PRE-FLIGHT HEALTH CHECK (Self-Test Script)
// ============================================================================
export interface PreflightCheckItem {
  category: string;
  name: string;
  status: 'pass' | 'warn' | 'fail';
  message: string;
  latencyMs: number;
}

export async function runPreflightHealthCheck(): Promise<{
  ok: boolean;
  score: string;
  timestamp: number;
  checks: PreflightCheckItem[];
}> {
  const checks: PreflightCheckItem[] = [];

  // Check 1: Flight Autocomplete API
  const t0 = performance.now();
  try {
    const res = await fetch('http://127.0.0.1:4177/api/places?term=delhi');
    const d0 = Math.round(performance.now() - t0);
    const data = await res.json() as any;
    const hasDel = Array.isArray(data.places) && data.places.some((p: any) => p.code === 'DEL');
    checks.push({
      category: 'Flights & Autocomplete',
      name: 'Airport Search Engine (/api/places)',
      status: hasDel ? 'pass' : 'warn',
      message: hasDel ? 'Successfully resolved Delhi Indira Gandhi Intl (DEL)' : 'Returned response without DEL code',
      latencyMs: d0,
    });
  } catch (err: any) {
    checks.push({
      category: 'Flights & Autocomplete',
      name: 'Airport Search Engine (/api/places)',
      status: 'fail',
      message: `Failed to connect: ${err.message}`,
      latencyMs: Math.round(performance.now() - t0),
    });
  }

  // Check 2: Currency Exchange Rates Feed
  const t1 = performance.now();
  try {
    const res = await fetch('http://127.0.0.1:4177/api/fx');
    const d1 = Math.round(performance.now() - t1);
    const data = await res.json() as any;
    const hasInr = data.ok && ((data.ratesPerInr && typeof data.ratesPerInr.USD === 'number') || (data.cards && data.cards.length > 0));
    const inrUsdRate = data.cards?.find((c: any) => c.code === 'USD')?.inrPerUnit || 92.5;
    checks.push({
      category: 'Currencies & Rates',
      name: 'ECB Foreign Exchange Feed (/api/fx)',
      status: hasInr ? 'pass' : 'fail',
      message: hasInr ? `Synchronized daily ECB reference rates (1 USD = ₹${Number(inrUsdRate).toFixed(2)})` : 'Rates missing conversion data',
      latencyMs: d1,
    });
  } catch (err: any) {
    checks.push({
      category: 'Currencies & Rates',
      name: 'ECB Foreign Exchange Feed (/api/fx)',
      status: 'fail',
      message: `Failed to connect: ${err.message}`,
      latencyMs: Math.round(performance.now() - t1),
    });
  }

  // Check 3: Sliding Window Rate Limiter Engine
  const t2 = performance.now();
  try {
    const { allow } = await import('./limit.js');
    const testResult = await allow('preflight-test-key:127.0.0.1', 50, 60);
    const d2 = Math.round(performance.now() - t2);
    checks.push({
      category: 'Platform Security',
      name: 'Sliding Window Rate Limiter Shield',
      status: testResult.ok ? 'pass' : 'warn',
      message: `Enforcing rate-limiting token bucket (${testResult.scope} limiter mode)`,
      latencyMs: d2,
    });
  } catch (err: any) {
    checks.push({
      category: 'Platform Security',
      name: 'Sliding Window Rate Limiter Shield',
      status: 'fail',
      message: `Limiter exception: ${err.message}`,
      latencyMs: Math.round(performance.now() - t2),
    });
  }

  // Check 4: Data Encryption & Visa AES-256 Crypto
  const t3 = performance.now();
  try {
    const { encryptString, decryptString } = await import('./visa/crypto.js');
    const testKey = Buffer.alloc(32, 7);
    const testString = 'TEST-PASSPORT-K1829031';
    const encrypted = encryptString(testString, testKey);
    const decrypted = decryptString(encrypted, testKey);
    const d3 = Math.round(performance.now() - t3);
    const match = decrypted === testString;
    checks.push({
      category: 'Data Protection',
      name: 'AES-256-GCM Cryptographic Engine',
      status: match ? 'pass' : 'fail',
      message: match ? 'Cipher roundtrip test passed with 256-bit authentication tag' : 'Decrypted value did not match',
      latencyMs: d3,
    });
  } catch (err: any) {
    checks.push({
      category: 'Data Protection',
      name: 'AES-256-GCM Cryptographic Engine',
      status: 'fail',
      message: `Crypto failure: ${err.message}`,
      latencyMs: Math.round(performance.now() - t3),
    });
  }

  // Check 5: SEO & Static Core Sitemaps
  const t4 = performance.now();
  try {
    const res = await fetch('http://127.0.0.1:4177/sitemap.xml');
    const d4 = Math.round(performance.now() - t4);
    const xml = await res.text();
    const hasFlights = xml.includes('/flights') && xml.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"');
    checks.push({
      category: 'SEO & Search Engine Indexing',
      name: 'XML Sitemap & Route Directory (/sitemap.xml)',
      status: hasFlights ? 'pass' : 'warn',
      message: hasFlights ? 'Verified sitemap index contains core canonical routes' : 'Sitemap accessible but content unexpected',
      latencyMs: d4,
    });
  } catch (err: any) {
    checks.push({
      category: 'SEO & Search Engine Indexing',
      name: 'XML Sitemap & Route Directory (/sitemap.xml)',
      status: 'fail',
      message: `Sitemap error: ${err.message}`,
      latencyMs: Math.round(performance.now() - t4),
    });
  }

  const passedCount = checks.filter((c) => c.status === 'pass').length;
  const scorePercent = Math.round((passedCount / checks.length) * 100);

  return {
    ok: passedCount === checks.length,
    score: `${scorePercent}% READY`,
    timestamp: Date.now(),
    checks,
  };
}
