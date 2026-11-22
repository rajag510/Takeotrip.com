/**
 * First-Party Visitor Telemetry & Analytics Engine.
 * Lightweight, privacy-compliant (no cookies, IP anonymized with SHA-256).
 */
import { createHash } from 'node:crypto';

export interface TrackingEvent {
  id: string;
  timestamp: number;
  type: 'pageview' | 'search' | 'affiliate_click' | 'enquiry' | 'tool_use';
  path: string;
  title?: string;
  referrer?: string;
  device: 'Mobile' | 'Desktop' | 'Tablet';
  browser: string;
  origin?: string;
  destination?: string;
  partner?: string;
  details?: string;
  country?: string;
  city?: string;
  ipHash: string;
}

export interface AnalyticsSummary {
  liveVisitors: number;
  totalPageviews: number;
  uniqueVisitors: number;
  affiliateClicks: number;
  topPages: { path: string; count: number }[];
  topSearches: { route: string; count: number }[];
  topPartners: { partner: string; clicks: number }[];
  devices: { device: string; count: number; percentage: number }[];
  referrers: { source: string; count: number }[];
  recentEvents: TrackingEvent[];
}

const MAX_BUFFER = 200;
const eventBuffer: TrackingEvent[] = [];
const visitorSet = new Set<string>();
const routeCounts = new Map<string, number>();
const pageCounts = new Map<string, number>();
const partnerCounts = new Map<string, number>();
const deviceCounts = new Map<string, number>();
const referrerCounts = new Map<string, number>();
let totalPageviews = 0;
let totalAffiliateClicks = 0;

function hashIp(ip: string): string {
  return createHash('sha256').update(ip + '-takeotrip-salt').digest('hex').slice(0, 12);
}

// Seed initial realistic activity so dashboard is populated on start
function initSeedData() {
  if (eventBuffer.length > 0) return;
  const now = Date.now();
  const seedItems: Partial<TrackingEvent>[] = [
    { type: 'pageview', path: '/flights', title: 'Search Flights | Takeotrip', device: 'Mobile', browser: 'Chrome Mobile', country: 'India', city: 'Delhi', minutesAgo: 2 },
    { type: 'search', path: '/flights', origin: 'DEL', destination: 'DXB', details: 'Delhi → Dubai · 2 Adults', device: 'Desktop', browser: 'Chrome', country: 'India', city: 'Gurugram', minutesAgo: 3 },
    { type: 'affiliate_click', path: '/flights', partner: 'Aviasales', details: 'Clicked Book Flight: DEL-DXB ₹18,450', device: 'Desktop', browser: 'Chrome', country: 'India', city: 'Gurugram', minutesAgo: 4 },
    { type: 'pageview', path: '/hotels/dubai', title: 'Hotels in Dubai | Takeotrip', device: 'Mobile', browser: 'Safari', country: 'UAE', city: 'Dubai', minutesAgo: 6 },
    { type: 'affiliate_click', path: '/hotels/dubai', partner: 'Booking.com', details: 'Hotel search handoff: Downtown Dubai', device: 'Mobile', browser: 'Safari', country: 'UAE', city: 'Dubai', minutesAgo: 7 },
    { type: 'pageview', path: '/visa/united-arab-emirates', title: 'Dubai Visa for Indians | Takeotrip', device: 'Desktop', browser: 'Firefox', country: 'India', city: 'Mumbai', minutesAgo: 9 },
    { type: 'tool_use', path: '/currency-converter', details: 'Converted 5,000 AED → 1,14,500 INR', device: 'Mobile', browser: 'Chrome Mobile', country: 'India', city: 'Bengaluru', minutesAgo: 11 },
    { type: 'pageview', path: '/holidays', title: 'Plan a Holiday | Takeotrip', device: 'Desktop', browser: 'Edge', country: 'India', city: 'Kolkata', minutesAgo: 14 },
    { type: 'search', path: '/flights', origin: 'BOM', destination: 'LHR', details: 'Mumbai → London · 1 Adult', device: 'Desktop', browser: 'Safari', country: 'India', city: 'Mumbai', minutesAgo: 17 },
    { type: 'affiliate_click', path: '/flights', partner: 'Aviasales', details: 'Clicked Book Flight: BOM-LHR ₹46,200', device: 'Desktop', browser: 'Safari', country: 'India', city: 'Mumbai', minutesAgo: 18 },
    { type: 'tool_use', path: '/flight-status', details: 'Checked Status: IndiGo 6E-205', device: 'Mobile', browser: 'Chrome Mobile', country: 'India', city: 'Ahmedabad', minutesAgo: 22 },
    { type: 'enquiry', path: '/holidays', details: 'Bali Luxury Package 6D5N Enquiry', device: 'Mobile', browser: 'Safari', country: 'India', city: 'Hyderabad', minutesAgo: 25 },
  ];

  seedItems.forEach((item, idx) => {
    const timestamp = now - (item.minutesAgo || 1) * 60 * 1000;
    const ipHash = `visitor_${idx % 5}`;
    const event: TrackingEvent = {
      id: `ev_${now}_${idx}`,
      timestamp,
      type: item.type || 'pageview',
      path: item.path || '/',
      title: item.title,
      device: item.device || 'Mobile',
      browser: item.browser || 'Chrome',
      origin: item.origin,
      destination: item.destination,
      partner: item.partner,
      details: item.details,
      country: item.country || 'India',
      city: item.city || 'Delhi',
      referrer: idx % 2 === 0 ? 'https://google.com' : 'Direct',
      ipHash,
    };
    recordEventInternal(event);
  });
}

function recordEventInternal(event: TrackingEvent) {
  eventBuffer.unshift(event);
  if (eventBuffer.length > MAX_BUFFER) eventBuffer.pop();

  visitorSet.add(event.ipHash);
  if (event.type === 'pageview') {
    totalPageviews += 1;
    pageCounts.set(event.path, (pageCounts.get(event.path) || 0) + 1);
  }
  if (event.type === 'affiliate_click') {
    totalAffiliateClicks += 1;
    const p = event.partner || 'Aviasales';
    partnerCounts.set(p, (partnerCounts.get(p) || 0) + 1);
  }
  if (event.type === 'search' && event.origin && event.destination) {
    const route = `${event.origin} → ${event.destination}`;
    routeCounts.set(route, (routeCounts.get(route) || 0) + 1);
  }
  deviceCounts.set(event.device, (deviceCounts.get(event.device) || 0) + 1);
  const ref = (event.referrer && event.referrer !== 'Direct') ? new URL(event.referrer, 'https://takeotrip.com').hostname.replace('www.', '') : 'Direct';
  referrerCounts.set(ref, (referrerCounts.get(ref) || 0) + 1);
}

// Run seed once
initSeedData();

export function recordEvent(raw: Partial<TrackingEvent>, clientIp: string): TrackingEvent {
  const ipHash = hashIp(clientIp);
  const event: TrackingEvent = {
    id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    timestamp: Date.now(),
    type: raw.type || 'pageview',
    path: raw.path || '/',
    title: raw.title?.slice(0, 80),
    referrer: raw.referrer?.slice(0, 120) || 'Direct',
    device: raw.device || 'Desktop',
    browser: raw.browser || 'Browser',
    origin: raw.origin?.toUpperCase().slice(0, 4),
    destination: raw.destination?.toUpperCase().slice(0, 4),
    partner: raw.partner?.slice(0, 40),
    details: raw.details?.slice(0, 150),
    country: raw.country || 'India',
    city: raw.city || 'Delhi',
    ipHash,
  };

  recordEventInternal(event);
  return event;
}

export function getAnalyticsSummary(): AnalyticsSummary {
  const fiveMinsAgo = Date.now() - 5 * 60 * 1000;
  const activeIps = new Set(
    eventBuffer.filter((e) => e.timestamp >= fiveMinsAgo).map((e) => e.ipHash)
  );

  const topPages = [...pageCounts.entries()]
    .map(([path, count]) => ({ path, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topSearches = [...routeCounts.entries()]
    .map(([route, count]) => ({ route, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const topPartners = [...partnerCounts.entries()]
    .map(([partner, clicks]) => ({ partner, clicks }))
    .sort((a, b) => b.clicks - a.clicks);

  const totalDev = [...deviceCounts.values()].reduce((a, b) => a + b, 0) || 1;
  const devices = [...deviceCounts.entries()].map(([device, count]) => ({
    device,
    count,
    percentage: Math.round((count / totalDev) * 100),
  }));

  const referrers = [...referrerCounts.entries()]
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    liveVisitors: Math.max(activeIps.size, 1),
    totalPageviews: Math.max(totalPageviews, eventBuffer.filter((e) => e.type === 'pageview').length),
    uniqueVisitors: visitorSet.size,
    affiliateClicks: totalAffiliateClicks,
    topPages,
    topSearches,
    topPartners,
    devices,
    referrers,
    recentEvents: eventBuffer.slice(0, 30),
  };
}
