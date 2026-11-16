/**
 * Server-only fare lookup.
 * TRAVELPAYOUTS_TOKEN is read here and sent only as the X-Access-Token header.
 * Never import this module from a client script.
 */
import { buildBookUrl, buildSearchPath } from './affiliate.js';
import { airlineName } from './airlines.js';
import { env } from './env.js';
import { sampleSearch } from './sample-flights.js';
import type { FlightOffer, SearchQuery, SearchResponse } from './types.js';

const cache = new Map<string, { at: number; ttl: number; body: SearchResponse }>();

export function resetSearchCache(): void {
  cache.clear();
}

class RateLimitError extends Error {
  name = 'RateLimitError';
}
class AuthError extends Error {
  name = 'AuthError';
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function keyOf(query: SearchQuery): string {
  return [query.origin, query.destination, query.depart, query.returnDate || '', query.adults, query.currency, query.trip].join('|');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function rowsFrom(payload: unknown): Record<string, unknown>[] {
  if (!isRecord(payload)) return [];
  const data = payload.data;
  if (Array.isArray(data)) return data.filter(isRecord);
  if (isRecord(data)) return Object.values(data).filter(isRecord);
  return [];
}

function num(value: unknown): number | undefined {
  const n = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

async function fetchJson(url: string, token: string): Promise<unknown> {
  let saw429 = false;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const response = await fetch(url, {
      headers: {
        'X-Access-Token': token,
        Accept: 'application/json',
        'User-Agent': 'Takeotrip.com/1.0',
      },
      signal: AbortSignal.timeout(6000),
    });
    if (response.status === 429) {
      saw429 = true;
      const retryAfter = Number(response.headers.get('retry-after'));
      const wait = Number.isFinite(retryAfter) && retryAfter >= 0 && retryAfter <= 2
        ? retryAfter * 1000
        : 350 * 2 ** attempt;
      if (attempt < 2 && wait > 0) await sleep(wait);
      continue;
    }
    if (response.status === 401 || response.status === 403) throw new AuthError('rejected');
    if (!response.ok) throw new Error(`upstream_${response.status}`);
    return response.json();
  }
  if (saw429) throw new RateLimitError('429');
  throw new Error('upstream');
}

function v3Url(query: SearchQuery, departure: string, ret?: string): string {
  const url = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
  const currency = query.currency.toLowerCase();
  url.searchParams.set('origin', query.origin);
  url.searchParams.set('destination', query.destination);
  url.searchParams.set('departure_at', departure);
  if (query.trip === 'round' && ret) url.searchParams.set('return_at', ret);
  url.searchParams.set('one_way', query.trip === 'oneway' ? 'true' : 'false');
  url.searchParams.set('sorting', 'price');
  url.searchParams.set('direct', 'false');
  url.searchParams.set('unique', 'false');
  url.searchParams.set('currency', currency);
  url.searchParams.set('cy', currency);
  url.searchParams.set('market', 'in');
  url.searchParams.set('limit', '30');
  url.searchParams.set('page', '1');
  return url.toString();
}

function v2Url(query: SearchQuery): string {
  const url = new URL('https://api.travelpayouts.com/v2/prices/latest');
  url.searchParams.set('origin', query.origin);
  url.searchParams.set('destination', query.destination);
  url.searchParams.set('currency', query.currency.toLowerCase());
  url.searchParams.set('period_type', 'month');
  url.searchParams.set('beginning_of_period', query.depart);
  url.searchParams.set('one_way', query.trip === 'oneway' ? 'true' : 'false');
  url.searchParams.set('sorting', 'price');
  url.searchParams.set('limit', '30');
  url.searchParams.set('trip_class', '0');
  url.searchParams.set('show_to_affiliates', 'false');
  return url.toString();
}

function mapRow(row: Record<string, unknown>, query: SearchQuery, marker: string): FlightOffer | null {
  const price = num(row.price) ?? num(row.value);
  if (!price || price <= 0) return null;
  const airline = String(row.airline || '').toUpperCase();
  const flightRaw = row.flight_number ? String(row.flight_number) : '';
  const depart = typeof row.departure_at === 'string'
    ? row.departure_at
    : typeof row.depart_date === 'string' ? row.depart_date : undefined;
  const back = typeof row.return_at === 'string'
    ? row.return_at
    : typeof row.return_date === 'string' ? row.return_date : undefined;
  const link = typeof row.link === 'string' && row.link.startsWith('/search/')
    ? row.link
    : buildSearchPath({
      origin: query.origin,
      destination: query.destination,
      depart: depart?.slice(0, 10) || query.depart,
      returnDate: query.trip === 'round' ? (back?.slice(0, 10) || query.returnDate) : undefined,
      adults: query.adults,
      trip: query.trip,
    });
  return {
    id: `${airline}-${flightRaw}-${depart || ''}-${price}`,
    origin: String(row.origin || query.origin),
    destination: String(row.destination || query.destination),
    airline,
    airlineName: airline ? airlineName(airline) : 'Airline not listed',
    flightNumber: flightRaw ? `${airline}${flightRaw}` : undefined,
    departureAt: depart,
    returnAt: back,
    durationTo: num(row.duration_to) ?? (query.trip === 'oneway' ? num(row.duration) : num(row.duration_to)),
    durationBack: num(row.duration_back),
    transfers: num(row.transfers) ?? num(row.number_of_changes),
    returnTransfers: num(row.return_transfers),
    price: Math.round(price),
    currency: query.currency,
    bookUrl: buildBookUrl(link, marker, query.subid),
  };
}

function dedupe(offers: FlightOffer[]): FlightOffer[] {
  const seen = new Set<string>();
  return offers.filter((offer) => {
    if (seen.has(offer.id)) return false;
    seen.add(offer.id);
    return true;
  });
}

async function liveSearch(query: SearchQuery, token: string): Promise<SearchResponse> {
  const marker = env('TRAVELPAYOUTS_MARKER');
  let rows = rowsFrom(await fetchJson(v3Url(query, query.depart, query.returnDate), token));
  if (rows.length < 3) {
    const month = query.depart.slice(0, 7);
    const retMonth = query.returnDate ? query.returnDate.slice(0, 7) : undefined;
    const more = rowsFrom(await fetchJson(v3Url(query, month, retMonth), token));
    rows = [...rows, ...more];
  }
  if (rows.length === 0) {
    try {
      rows = rowsFrom(await fetchJson(v2Url(query), token));
    } catch (error) {
      if (error instanceof RateLimitError || error instanceof AuthError) throw error;
    }
  }
  const results = dedupe(rows.map((row) => mapRow(row, query, marker)).filter((item): item is FlightOffer => Boolean(item)))
    .sort((a, b) => a.price - b.price)
    .slice(0, 12);
  return {
    ok: true,
    source: 'live',
    disclaimer: 'These are recent cached fares from Aviasales, not a live checkout price. The amount can change before you pay.',
    currency: query.currency,
    queried: query,
    results,
  };
}

function errorResponse(query: SearchQuery, error: string, message: string): SearchResponse {
  return {
    ok: false,
    source: 'error',
    error,
    message,
    disclaimer: message,
    currency: query.currency,
    queried: query,
    results: [],
  };
}

/** Lowest cached round trips out of one city. Never fills in a sample fare. */
export async function cachedCityFares(origin: string, subid = 'takeotrip-deals'): Promise<{ offers: FlightOffer[]; error?: 'no_token' | 'rate_limited' | 'unauthorized' | 'upstream' }> {
  const token = env('TRAVELPAYOUTS_TOKEN');
  if (!token || !/^[A-Z]{3}$/.test(origin)) return { offers: [], error: 'no_token' };
  const url = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
  url.searchParams.set('origin', origin);
  url.searchParams.set('unique', 'true');
  url.searchParams.set('sorting', 'route');
  url.searchParams.set('currency', 'inr');
  url.searchParams.set('cy', 'inr');
  url.searchParams.set('market', 'in');
  url.searchParams.set('limit', '10');
  url.searchParams.set('page', '1');
  url.searchParams.set('one_way', 'false');
  url.searchParams.set('direct', 'false');
  try {
    const rows = rowsFrom(await fetchJson(url.toString(), token));
    const marker = env('TRAVELPAYOUTS_MARKER');
    const offers: FlightOffer[] = [];
    for (const row of rows) {
      const destination = String(row.destination || '').toUpperCase();
      const depart = String(row.departure_at || row.depart_date || '').slice(0, 10);
      const returnRaw = String(row.return_at || row.return_date || '').slice(0, 10);
      if (!/^[A-Z]{3}$/.test(destination) || destination === origin || !/^\d{4}-\d{2}-\d{2}$/.test(depart)) continue;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(returnRaw)) continue;
      const offer = mapRow(row, {
        origin,
        destination,
        depart,
        returnDate: returnRaw,
        adults: 1,
        currency: 'INR',
        trip: 'round',
        subid,
      }, marker);
      if (offer) offers.push(offer);
    }
    return { offers: offers.sort((a, b) => a.price - b.price).slice(0, 6) };
  } catch (error) {
    if (error instanceof RateLimitError) return { offers: [], error: 'rate_limited' };
    if (error instanceof AuthError) return { offers: [], error: 'unauthorized' };
    return { offers: [], error: 'upstream' };
  }
}

export async function searchFlights(query: SearchQuery): Promise<SearchResponse> {
  const cacheKey = keyOf(query);
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < hit.ttl) return hit.body;

  const token = env('TRAVELPAYOUTS_TOKEN');
  if (!token) {
    const body = sampleSearch(query, env('TRAVELPAYOUTS_MARKER'));
    cache.set(cacheKey, { at: Date.now(), ttl: 60_000, body });
    return body;
  }

  try {
    const body = await liveSearch(query, token);
    cache.set(cacheKey, { at: Date.now(), ttl: 10 * 60_000, body });
    return body;
  } catch (error) {
    if (error instanceof RateLimitError) {
      return errorResponse(query, 'rate_limited', 'Aviasales is limiting fare requests. We retried with a short backoff. Wait a minute and search again.');
    }
    if (error instanceof AuthError) {
      return errorResponse(query, 'unauthorized', 'Travelpayouts refused the API token. Check TRAVELPAYOUTS_TOKEN. It stays on the server.');
    }
    return errorResponse(query, 'upstream', 'The fare service did not respond. Nothing was booked. Try again shortly.');
  }
}
