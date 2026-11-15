import { buildBookUrl, buildSearchPath, type TripType } from './affiliate.js';
import { airlineName } from './airlines.js';
import { haul } from './places.js';
import type { FlightOffer, SearchQuery, SearchResponse } from './types.js';

const CARRIERS: Record<string, string[]> = {
  domestic: ['6E', 'AI', 'QP'],
  short: ['6E', 'EK', 'FZ'],
  long: ['AI', 'EK', 'QR'],
};

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function basePrice(origin: string, destination: string): number {
  const key = `${origin}-${destination}`;
  const known: Record<string, number> = {
    'DEL-GOI': 4800,
    'BOM-DEL': 4200,
    'DEL-DXB': 14200,
    'BOM-LON': 38500,
    'DEL-NYC': 62000,
    'BLR-SIN': 16800,
    'DEL-MLE': 22000,
    'BOM-BKK': 15400,
    'HYD-DXB': 13600,
    'BLR-GOI': 3900,
  };
  if (known[key]) return known[key];
  const band = haul(origin, destination);
  const n = hash(key);
  if (band === 'domestic') return 3800 + (n % 30) * 100;
  if (band === 'short') return 11000 + (n % 40) * 100;
  return 34000 + (n % 80) * 200;
}

function at(day: string, hour: number, minute: number): string {
  return `${day}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00+05:30`;
}

export function sampleSearch(query: SearchQuery, marker = ''): SearchResponse {
  const band = haul(query.origin, query.destination);
  const carriers = CARRIERS[band];
  const start = basePrice(query.origin, query.destination);
  const seed = hash(`${query.origin}${query.destination}${query.depart}`);
  const hours = [6, 13, 19];
  const results: FlightOffer[] = carriers.map((code, index) => {
    const depart = at(query.depart, hours[index], (seed + index * 15) % 50);
    const duration = band === 'domestic' ? 125 + index * 35 : band === 'short' ? 210 + index * 50 : 540 + index * 70;
    const stops = index === 2 ? 1 : 0;
    const price = Math.round((start * (1 + index * 0.16)) / 100) * 100;
    const path = buildSearchPath({
      origin: query.origin,
      destination: query.destination,
      depart: query.depart,
      returnDate: query.returnDate,
      adults: query.adults,
      trip: query.trip,
    });
    return {
      id: `sample-${code}-${index}`,
      origin: query.origin,
      destination: query.destination,
      airline: code,
      airlineName: airlineName(code),
      flightNumber: `${code}${200 + index * 17}`,
      departureAt: depart,
      returnAt: query.trip === 'round' && query.returnDate ? at(query.returnDate, 10 + index, 20) : undefined,
      durationTo: duration,
      transfers: stops,
      returnTransfers: query.trip === 'round' ? stops : undefined,
      price,
      currency: 'INR',
      bookUrl: buildBookUrl(path, marker, query.subid),
    };
  });

  const currencyNote = query.currency !== 'INR'
    ? ' Sample amounts stay in INR even if another currency is selected.'
    : '';

  return {
    ok: true,
    source: 'sample',
    disclaimer: `Sample fares for preview — not live prices. Add TRAVELPAYOUTS_TOKEN on the server to show cached Aviasales fares.${currencyNote}`,
    currency: 'INR',
    queried: query,
    results,
  };
}

export function emptyQuery(partial: Partial<SearchQuery> & Pick<SearchQuery, 'origin' | 'destination'>): SearchQuery {
  return {
    origin: partial.origin,
    destination: partial.destination,
    depart: partial.depart || '2026-12-15',
    returnDate: partial.returnDate,
    adults: partial.adults || 1,
    currency: partial.currency || 'INR',
    trip: (partial.trip || 'round') as TripType,
    subid: partial.subid || 'takeotrip',
  };
}
