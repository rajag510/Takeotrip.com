/**
 * Cheap-fare and weekend windows. Dates and links only — no prices are invented here.
 * A card is built from a live cached offer by the server handler.
 */
import { addDays } from './format.js';
import { placeLabel } from './places.js';
import type { FlightOffer } from './types.js';

export const DEAL_ORIGIN_CODES = ['DEL', 'BOM', 'BLR', 'HYD', 'MAA', 'CCU', 'COK', 'AMD', 'GOI', 'PNQ', 'JAI'] as const;

export type DealOrigin = (typeof DEAL_ORIGIN_CODES)[number];

export type WeekendPattern = 'fri-sun' | 'sat-mon';

export type WeekendWindow = {
  pattern: WeekendPattern;
  depart: string;
  returnDate: string;
};

export type DealPhoto = 'dubai' | 'london' | 'newyork' | 'singapore';

export type DealCard = {
  origin: string;
  destination: string;
  originName: string;
  destinationName: string;
  depart: string;
  returnDate: string;
  price: number;
  currency: 'INR';
  href: string;
  pattern?: WeekendPattern;
  photo?: DealPhoto;
};

const PHOTOS: Record<string, DealPhoto> = {
  DXB: 'dubai',
  LON: 'london',
  LHR: 'london',
  NYC: 'newyork',
  JFK: 'newyork',
  EWR: 'newyork',
  SIN: 'singapore',
};

/** Cities the weekend search can price. Not a ranking. */
const WEEKEND_POOL = ['GOI', 'JAI', 'COK', 'BLR', 'BOM', 'DEL', 'HYD', 'MAA', 'CCU', 'DXB', 'SIN'];

export function isDealOrigin(code: string): code is DealOrigin {
  return (DEAL_ORIGIN_CODES as readonly string[]).includes(code);
}

export function istDay(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

function weekday(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

function firstOnOrAfter(iso: string, target: number): string {
  const delta = (target - weekday(iso) + 7) % 7;
  return addDays(iso, delta);
}

/** Next Friday–Sunday and Saturday–Monday trips, in India calendar dates. */
export function upcomingWeekends(today: string, count = 4): WeekendWindow[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || count < 1) return [];
  const friday = firstOnOrAfter(today, 5);
  const saturday = firstOnOrAfter(today, 6);
  const windows: WeekendWindow[] = [];
  for (let i = 0; i < count; i += 1) {
    const fri = addDays(friday, i * 7);
    windows.push({ pattern: 'fri-sun', depart: fri, returnDate: addDays(fri, 2) });
    const sat = addDays(saturday, i * 7);
    windows.push({ pattern: 'sat-mon', depart: sat, returnDate: addDays(sat, 2) });
  }
  return windows;
}

export function weekendQueries(origin: string, today: string, count = 4): Array<WeekendWindow & { destination: string }> {
  const pool = WEEKEND_POOL.filter((code) => code !== origin);
  if (!pool.length) return [];
  return upcomingWeekends(today, count).map((window, index) => ({
    ...window,
    destination: pool[index % pool.length],
  }));
}

export function dealSearchHref(input: {
  origin: string;
  destination: string;
  depart: string;
  returnDate: string;
}, marker = ''): string {
  const params = new URLSearchParams({
    origin: input.origin,
    destination: input.destination,
    depart: input.depart,
    return: input.returnDate,
    adults: '1',
    currency: 'INR',
    trip: 'round',
    subid: 'takeotrip-deals',
  });
  if (marker && marker.length <= 32 && /^[A-Za-z0-9._-]+$/.test(marker)) params.set('marker', marker);
  return `/search?${params.toString()}`;
}

export function acceptLiveOffer(source: string, offer: FlightOffer | undefined): FlightOffer | null {
  if (source !== 'live' || !offer || !Number.isFinite(offer.price) || offer.price <= 0) return null;
  return offer;
}

export function cardFromOffer(
  offer: FlightOffer,
  marker = '',
  pattern?: WeekendPattern,
  expected?: { depart: string; returnDate: string },
): DealCard | null {
  const origin = String(offer.origin || '').toUpperCase();
  const destination = String(offer.destination || '').toUpperCase();
  const depart = String(offer.departureAt || '').slice(0, 10);
  const returnDate = String(offer.returnAt || '').slice(0, 10);
  if (!/^[A-Z]{3}$/.test(origin) || !/^[A-Z]{3}$/.test(destination) || origin === destination) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(depart) || !/^\d{4}-\d{2}-\d{2}$/.test(returnDate)) return null;
  if (!Number.isFinite(offer.price) || offer.price <= 0) return null;
  if (expected && (depart !== expected.depart || returnDate !== expected.returnDate)) return null;
  const photo = PHOTOS[destination];
  return {
    origin,
    destination,
    originName: placeLabel(origin),
    destinationName: placeLabel(destination),
    depart,
    returnDate,
    price: Math.round(offer.price),
    currency: 'INR',
    href: dealSearchHref({ origin, destination, depart, returnDate }, marker),
    ...(pattern ? { pattern } : {}),
    ...(photo ? { photo } : {}),
  };
}
