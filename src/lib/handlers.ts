import { handleAlerts } from './alert-http.js';
import { lowestByDay } from './calendar.js';
import { aviasalesDayUrl, hotelPartnerUrl, sanitizeSubid } from './affiliate.js';
import { mapStates, positionAccess } from './positions.js';
import { corsHeaders } from './cors.js';
import { env } from './env.js';
import { allow, clientIp } from './limit.js';
import { AED_PEG_LABEL, AED_PEG_URL, CURRENCY_NAMES, FX_DISCLAIMER, currencyFace, formatIst, observations, parseEcbRows, popularCards } from './fx.js';
import { searchFlights, cachedCityFares } from './flight-search.js';
import { acceptLiveOffer, cardFromOffer, isDealOrigin, istDay, weekendQueries, type DealCard } from './deals.js';
import { filterPlaces, mergePlaces, parsePlaceCode, placeLabel, type Place } from './places.js';
import { recordEvent, getAnalyticsSummary, type TrackingEvent } from './analytics.js';
import {
  getEnquiries,
  addEnquiry,
  updateEnquiryStatus,
  getNoticeConfig,
  updateNoticeConfig,
  getSubscribers,
  addSubscriber,
  getSystemDiagnostics,
  calculatePackageQuote,
  runPreflightHealthCheck,
  HOLIDAY_CATALOG,
} from './admin-ops.js';
import {
  getRateLimitLogs,
  getWhitelist,
  getBlacklist,
  addWhitelist,
  removeWhitelist,
  addBlacklist,
  removeBlacklist,
} from './limit.js';
import { resetSearchCache } from './flight-search.js';
import type { SearchQuery, SearchResponse } from './types.js';

const CURRENCIES = ['INR', 'USD', 'EUR', 'AED', 'GBP'];
const placesCache = new Map<string, { at: number; body: unknown }>();
const ratesCache = new Map<string, { at: number; body: unknown }>();
const fxCache = new Map<string, { at: number; body: unknown }>();
const dealsCache = new Map<string, { at: number; body: unknown }>();
const calendarCache = new Map<string, { at: number; body: unknown }>();
const cityFareCache = new Map<string, { at: number; body: unknown }>();

const RECENT_PRICE_LABEL = 'Recent prices found by travellers, not live.';

export type HandlerResult = {
  status: number;
  headers: Record<string, string>;
  body?: unknown;
};

function jsonHeaders(seconds: number): Record<string, string> {
  return {
    'content-type': 'application/json; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'cache-control': `public, max-age=${Math.min(seconds, 60)}`,
    'cdn-cache-control': `public, s-maxage=${seconds}, stale-while-revalidate=${seconds}`,
    'vercel-cdn-cache-control': `public, s-maxage=${seconds}, stale-while-revalidate=${seconds}`,
  };
}

function noStore(): Record<string, string> {
  return {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
  };
}

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function withinHorizon(value: string, now = Date.now()): boolean {
  const day = Date.parse(`${value}T00:00:00Z`);
  return day >= now - 24 * 60 * 60 * 1000 && day <= now + 366 * 24 * 60 * 60 * 1000;
}

function daysBetween(start: string, end: string): number {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000);
}

export function parseSearchQuery(params: URLSearchParams): { ok: true; query: SearchQuery } | { ok: false; message: string } {
  const origin = parsePlaceCode(params.get('origin') || '');
  const destination = parsePlaceCode(params.get('destination') || '');
  const depart = params.get('depart') || '';
  const returnDate = params.get('return') || '';
  const trip = params.get('trip') === 'oneway' ? 'oneway' : 'round';
  const adults = Math.min(9, Math.max(1, Number(params.get('adults') || 1) || 1));
  const currency = (params.get('currency') || 'INR').toUpperCase();
  const subid = sanitizeSubid(params.get('subid') || 'takeotrip-search');
  if (!origin || !destination) return { ok: false, message: 'Choose an origin and destination, or type a 3-letter code.' };
  if (origin === destination) return { ok: false, message: 'Origin and destination need to be different.' };
  if (!isDate(depart) || !withinHorizon(depart)) return { ok: false, message: 'Choose a departure date.' };
  if (trip === 'round' && (!isDate(returnDate) || !withinHorizon(returnDate))) return { ok: false, message: 'Choose a return date, or switch to one way.' };
  if (trip === 'round' && returnDate < depart) return { ok: false, message: 'The return date is before departure.' };
  if (trip === 'round' && daysBetween(depart, returnDate) > 365) return { ok: false, message: 'Choose a return within a year of departure.' };
  if (!CURRENCIES.includes(currency)) return { ok: false, message: 'That currency is not supported.' };
  return {
    ok: true,
    query: {
      origin,
      destination,
      depart,
      returnDate: trip === 'round' ? returnDate : undefined,
      adults,
      currency,
      trip,
      subid,
    },
  };
}

async function places(params: URLSearchParams): Promise<HandlerResult> {
  const term = (params.get('term') || '').slice(0, 40);
  const cached = placesCache.get(term.toLowerCase());
  if (cached && Date.now() - cached.at < 6 * 60 * 60 * 1000) {
    return { status: 200, headers: jsonHeaders(12 * 60 * 60), body: cached.body };
  }
  const local = filterPlaces(term).slice(0, 8);
  let placesOut: Place[] = local;
  let source = 'local';
  if (term.trim().length >= 2) {
    try {
      const url = new URL('https://autocomplete.travelpayouts.com/places2');
      url.searchParams.set('term', term.trim());
      url.searchParams.set('locale', 'en');
      url.searchParams.append('types[]', 'city');
      url.searchParams.append('types[]', 'airport');
      const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) });
      if (response.ok) {
        const data = await response.json() as unknown[];
        const remote: Place[] = [];
        if (Array.isArray(data)) {
          for (const item of data) {
            if (!item || typeof item !== 'object') continue;
            const row = item as Record<string, unknown>;
            const code = String(row.code || '').toUpperCase();
            if (!/^[A-Z]{3}$/.test(code)) continue;
            remote.push({
              code,
              city: String(row.city_name || row.name || code),
              name: String(row.name || row.city_name || code),
              country: String(row.country_name || ''),
              countryCode: String(row.country_code || '').toUpperCase(),
              type: row.type === 'airport' ? 'airport' : 'city',
            });
          }
        }
        placesOut = mergePlaces(remote, local).slice(0, 8);
        source = 'live';
      }
    } catch {
      source = 'local';
    }
  }
  const body = { ok: true, source, places: placesOut };
  placesCache.set(term.toLowerCase(), { at: Date.now(), body });
  return { status: 200, headers: jsonHeaders(12 * 60 * 60), body };
}

async function flights(params: URLSearchParams): Promise<HandlerResult> {
  const parsed = parseSearchQuery(params);
  if (!parsed.ok) {
    return { status: 400, headers: noStore(), body: { ok: false, error: 'bad_request', message: parsed.message, results: [] } };
  }
  const body: SearchResponse = await searchFlights(parsed.query);
  const status = body.error === 'rate_limited' ? 429 : body.error === 'unauthorized' ? 401 : body.error ? 502 : 200;
  return {
    status,
    headers: status === 200 ? jsonHeaders(body.source === 'live' ? 600 : 60) : noStore(),
    body,
  };
}

function hotels(params: URLSearchParams): HandlerResult {
  const destination = (params.get('destination') || '').trim();
  const checkIn = params.get('checkIn') || '';
  const checkOut = params.get('checkOut') || '';
  const adults = Number(params.get('adults') || 2) || 2;
  if (destination.length < 2 || !isDate(checkIn) || !isDate(checkOut) || checkOut <= checkIn) {
    return { status: 400, headers: noStore(), body: { ok: false, message: 'Add a city and dates before opening Booking.com.' } };
  }
  const location = hotelPartnerUrl({
    destination,
    checkIn,
    checkOut,
    adults,
    marker: env('TRAVELPAYOUTS_MARKER'),
    subid: params.get('subid') || 'takeotrip-hotels',
    program: env('TRAVELPAYOUTS_HOTEL_PROGRAM'),
    aid: env('TRAVELPAYOUTS_BOOKING_AID'),
  });
  return { status: 302, headers: { location, 'cache-control': 'no-store' } };
}

async function deals(params: URLSearchParams): Promise<HandlerResult> {
  const origin = (params.get('origin') || 'DEL').trim().toUpperCase();
  if (!isDealOrigin(origin)) {
    return { status: 400, headers: noStore(), body: { ok: false, message: 'Choose a city from the list.', cheapest: [], weekends: [] } };
  }
  const token = env('TRAVELPAYOUTS_TOKEN');
  const unavailable = 'Cached prices are unavailable until the fare token is set. Sample fares are not shown here.';
  if (!token) {
    return { status: 503, headers: noStore(), body: { ok: false, message: unavailable, cheapest: [], weekends: [] } };
  }
  const hit = dealsCache.get(origin);
  if (hit && Date.now() - hit.at < 3600_000) {
    return { status: 200, headers: jsonHeaders(3600), body: hit.body };
  }
  const city = await cachedCityFares(origin);
  if (city.error === 'unauthorized') {
    return { status: 401, headers: noStore(), body: { ok: false, message: 'Travelpayouts refused the API token. Sample fares are not shown here.', cheapest: [], weekends: [] } };
  }
  if (city.error === 'rate_limited') {
    return { status: 429, headers: noStore(), body: { ok: false, message: 'Aviasales is limiting fare requests. Wait a minute and try again.', cheapest: [], weekends: [] } };
  }
  const marker = env('TRAVELPAYOUTS_MARKER');
  const cheapest: DealCard[] = [];
  for (const offer of city.offers) {
    const card = cardFromOffer(offer, marker);
    if (card) cheapest.push(card);
  }
  const windows = weekendQueries(origin, istDay(), 4);
  const weekendResults = await Promise.all(windows.map(async (window) => {
    const body = await searchFlights({
      origin,
      destination: window.destination,
      depart: window.depart,
      returnDate: window.returnDate,
      adults: 1,
      currency: 'INR',
      trip: 'round',
      subid: 'takeotrip-deals',
    });
    const offer = acceptLiveOffer(body.source, body.results[0]);
    const card = offer ? cardFromOffer(offer, marker, window.pattern, { depart: window.depart, returnDate: window.returnDate }) : null;
    return { card, error: body.error };
  }));
  if (weekendResults.some((item) => item.error === 'unauthorized') && cheapest.length === 0) {
    return { status: 401, headers: noStore(), body: { ok: false, message: 'Travelpayouts refused the API token. Sample fares are not shown here.', cheapest: [], weekends: [] } };
  }
  if (weekendResults.some((item) => item.error === 'rate_limited') && cheapest.length === 0 && weekendResults.every((item) => !item.card)) {
    return { status: 429, headers: noStore(), body: { ok: false, message: 'Aviasales is limiting fare requests. Wait a minute and try again.', cheapest: [], weekends: [] } };
  }
  const weekends = weekendResults.flatMap((item) => (item.card ? [item.card] : []));
  weekends.sort((a, b) => a.depart.localeCompare(b.depart) || (a.pattern || '').localeCompare(b.pattern || ''));
  const empty = cheapest.length === 0 && weekends.length === 0;
  if (empty && city.error === 'upstream' && weekendResults.every((item) => item.error)) {
    return { status: 502, headers: noStore(), body: { ok: false, message: 'The cached fare service did not respond. Nothing was invented in its place.', cheapest: [], weekends: [] } };
  }
  const payload = {
    ok: true,
    source: 'live',
    origin,
    originName: placeLabel(origin),
    cheapest,
    weekends,
    disclaimer: 'Cached prices, may change. Not a live checkout fare.',
    ...(empty ? { message: 'No cached fares came back for that city. Sample fares are not shown here.' } : {}),
  };
  if (!empty) dealsCache.set(origin, { at: Date.now(), body: payload });
  return { status: 200, headers: empty ? noStore() : jsonHeaders(3600), body: payload };
}

async function readPriceRows(url: URL, token: string): Promise<{ ok: true; rows: unknown } | { ok: false }> {
  const response = await fetch(url, {
    headers: { 'X-Access-Token': token, Accept: 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return { ok: false };
  const data = await response.json() as { data?: unknown; success?: boolean };
  if (data.success === false) return { ok: false };
  return { ok: true, rows: data.data };
}

async function calendar(params: URLSearchParams): Promise<HandlerResult> {
  const origin = parsePlaceCode(params.get('origin') || '');
  const destination = parsePlaceCode(params.get('destination') || '');
  const month = params.get('month') || '';
  if (!origin || !destination || origin === destination || !/^\d{4}-\d{2}$/.test(month)) {
    return { status: 400, headers: noStore(), body: { ok: false, message: 'Choose two cities and a month.' } };
  }
  const token = env('TRAVELPAYOUTS_TOKEN');
  if (!token) {
    return { status: 503, headers: noStore(), body: { ok: false, message: 'Recent prices are unavailable until the fare token is set. Sample fares are not shown here.' } };
  }
  const subid = sanitizeSubid(params.get('subid') || 'takeotrip-calendar');
  const cacheKey = `${origin}|${destination}|${month}|${subid}`;
  const hit = calendarCache.get(cacheKey);
  if (hit && Date.now() - hit.at < 3600_000) {
    return { status: 200, headers: jsonHeaders(3600), body: hit.body };
  }
  const matrix = new URL('https://api.travelpayouts.com/v2/prices/month-matrix');
  matrix.searchParams.set('origin', origin);
  matrix.searchParams.set('destination', destination);
  matrix.searchParams.set('month', `${month}-01`);
  matrix.searchParams.set('currency', 'inr');
  matrix.searchParams.set('one_way', 'true');
  matrix.searchParams.set('show_to_affiliates', 'true');
  matrix.searchParams.set('limit', '31');
  const dated = new URL('https://api.travelpayouts.com/aviasales/v3/prices_for_dates');
  dated.searchParams.set('origin', origin);
  dated.searchParams.set('destination', destination);
  dated.searchParams.set('departure_at', month);
  dated.searchParams.set('currency', 'inr');
  dated.searchParams.set('one_way', 'true');
  dated.searchParams.set('sorting', 'price');
  dated.searchParams.set('unique', 'false');
  dated.searchParams.set('limit', '30');
  dated.searchParams.set('direct', 'false');
  try {
    let rows: unknown = [];
    let sawOk = false;
    const first = await readPriceRows(matrix, token);
    if (first.ok) {
      sawOk = true;
      rows = first.rows;
    }
    if (lowestByDay(rows).length === 0) {
      const second = await readPriceRows(dated, token);
      if (second.ok) {
        sawOk = true;
        const extra = lowestByDay(second.rows);
        if (extra.length) rows = second.rows;
      }
    }
    if (!sawOk) {
      return { status: 502, headers: noStore(), body: { ok: false, message: 'The cached calendar did not respond.' } };
    }
    const marker = env('TRAVELPAYOUTS_MARKER');
    const days = lowestByDay(rows).map((day) => ({
      ...day,
      href: aviasalesDayUrl({
        origin,
        destination,
        depart: day.date,
        marker,
        subid,
      }),
    }));
    const body = {
      ok: true,
      origin,
      destination,
      month,
      days,
      disclaimer: RECENT_PRICE_LABEL,
    };
    if (days.length) calendarCache.set(cacheKey, { at: Date.now(), body });
    return { status: 200, headers: days.length ? jsonHeaders(3600) : noStore(), body };
  } catch {
    return { status: 502, headers: noStore(), body: { ok: false, message: 'The cached calendar did not respond.' } };
  }
}

async function cityFares(params: URLSearchParams): Promise<HandlerResult> {
  const origin = parsePlaceCode(params.get('origin') || '');
  if (!origin) {
    return { status: 400, headers: noStore(), body: { ok: false, message: 'Choose a city.', destinations: [] } };
  }
  const empty = {
    ok: true,
    source: 'unavailable' as const,
    origin,
    originName: placeLabel(origin),
    destinations: [] as unknown[],
    disclaimer: RECENT_PRICE_LABEL,
    message: 'Recent prices are unavailable until the fare token is set. Sample fares are not shown here.',
  };
  const token = env('TRAVELPAYOUTS_TOKEN');
  if (!token) return { status: 200, headers: noStore(), body: empty };
  const hit = cityFareCache.get(origin);
  if (hit && Date.now() - hit.at < 3600_000) {
    return { status: 200, headers: jsonHeaders(3600), body: hit.body };
  }
  const city = await cachedCityFares(origin, 'takeotrip-from-city');
  if (city.error === 'unauthorized') {
    return { status: 401, headers: noStore(), body: { ...empty, ok: false, message: 'Travelpayouts refused the API token. Sample fares are not shown here.' } };
  }
  if (city.error === 'rate_limited') {
    return { status: 429, headers: noStore(), body: { ...empty, ok: false, message: 'Aviasales is limiting fare requests. Wait a minute and try again.' } };
  }
  if (city.error === 'upstream') {
    return { status: 502, headers: noStore(), body: { ...empty, ok: false, message: 'The cached fare service did not respond. Nothing was invented in its place.' } };
  }
  const destinations = city.offers.map((offer) => ({
    destination: offer.destination,
    destinationName: placeLabel(offer.destination),
    depart: offer.departureAt?.slice(0, 10) || '',
    returnDate: offer.returnAt?.slice(0, 10) || '',
    price: offer.price,
    currency: 'INR',
    airlineName: offer.airlineName,
    href: offer.bookUrl,
  }));
  const body = {
    ok: true,
    source: 'live',
    origin,
    originName: placeLabel(origin),
    destinations,
    disclaimer: RECENT_PRICE_LABEL,
    ...(destinations.length === 0 ? { message: 'No recent prices came back for that city. Sample fares are not shown here.' } : {}),
  };
  if (destinations.length) cityFareCache.set(origin, { at: Date.now(), body });
  return { status: 200, headers: destinations.length ? jsonHeaders(3600) : noStore(), body };
}

async function positions(): Promise<HandlerResult> {
  const access = positionAccess();
  if (!access.allowed) {
    return { status: 403, headers: noStore(), body: { ok: false, blocked: true, message: access.message } };
  }
  // A licensed caller only. Box is about 20° by 16° over part of India, which OpenSky bills above one credit.
  const upstream = 'https://opensky-network.org/api/states/all?lamin=8&lomin=72&lamax=28&lomax=88';
  try {
    const response = await fetch(upstream, { signal: AbortSignal.timeout(8000) });
    if (response.status === 429) {
      return { status: 429, headers: { ...noStore(), 'retry-after': '60' }, body: { ok: false, message: 'OpenSky asked us to wait. Positions are not refreshed.' } };
    }
    if (!response.ok) {
      return { status: 502, headers: noStore(), body: { ok: false, message: 'OpenSky did not return positions.' } };
    }
    const data = await response.json() as { states?: unknown };
    return {
      status: 200,
      headers: jsonHeaders(60),
      body: {
        ok: true,
        provider: 'opensky',
        positions: mapStates(data.states),
        disclaimer: 'Positions only, not a flight-number tracker. Coverage depends on volunteer receivers and can be thin over India. This list refreshes no faster than once a minute.',
      },
    };
  } catch {
    return { status: 502, headers: noStore(), body: { ok: false, message: 'OpenSky did not respond.' } };
  }
}

async function fx(): Promise<HandlerResult> {
  const hit = fxCache.get('ecb-inr');
  if (hit && Date.now() - hit.at < 60 * 60 * 1000) {
    return { status: 200, headers: jsonHeaders(3600), body: hit.body };
  }
  const end = new Date();
  const start = new Date(end.getTime() - 21 * 24 * 60 * 60 * 1000);
  const from = start.toISOString().slice(0, 10);
  const url = `https://api.frankfurter.dev/v2/providers/ecb/rates?base=INR&from=${from}`;
  try {
    const response = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) {
      return { status: 502, headers: noStore(), body: { ok: false, message: 'ECB reference rates are unavailable.' } };
    }
    const table = observations(parseEcbRows(await response.json()));
    if (!table) {
      return { status: 502, headers: noStore(), body: { ok: false, message: 'ECB reference rates are unavailable.' } };
    }
    const fetchedAt = new Date().toISOString();
    const currencies = ['INR', ...Object.keys(table.latest.rates).sort()];
    if (table.latest.rates.USD && !currencies.includes('AED')) currencies.push('AED');
    const cards = popularCards(table.latest, table.previous);
    const body = {
      ok: true,
      disclaimer: FX_DISCLAIMER,
      attribution: 'Source: ECB statistics. Delivered by the Frankfurter API.',
      frequency: 'Once each business day. Not a live tick.',
      referenceDate: table.latest.date,
      previousDate: table.previous?.date || null,
      fetchedAt,
      fetchedAtIst: formatIst(fetchedAt),
      cacheMs: 60 * 60 * 1000,
      aedPeg: {
        perUsd: 3.6725,
        label: AED_PEG_LABEL,
        url: AED_PEG_URL,
      },
      currencies: currencies.map((code) => ({
        code,
        name: CURRENCY_NAMES[code] || code,
        flag: currencyFace(code).flag,
        symbol: currencyFace(code).symbol,
        derived: code === 'AED',
      })),
      ratesPerInr: table.latest.rates,
      cards,
    };
    fxCache.set('ecb-inr', { at: Date.now(), body });
    return { status: 200, headers: jsonHeaders(3600), body };
  } catch {
    return { status: 502, headers: noStore(), body: { ok: false, message: 'ECB reference rates are unavailable.' } };
  }
}

async function rates(params: URLSearchParams): Promise<HandlerResult> {
  const from = (params.get('from') || 'INR').toLowerCase();
  const to = (params.get('to') || 'USD').toLowerCase();
  if (!/^[a-z]{3}$/.test(from) || !/^[a-z]{3}$/.test(to)) {
    return { status: 400, headers: noStore(), body: { ok: false, message: 'Use 3-letter currency codes.' } };
  }
  const cacheKey = `${from}-${to}`;
  const hit = ratesCache.get(cacheKey);
  if (hit && Date.now() - hit.at < 12 * 60 * 60 * 1000) {
    return { status: 200, headers: jsonHeaders(12 * 60 * 60), body: hit.body };
  }
  try {
    const response = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${from}.min.json`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json() as { date?: string } & Record<string, Record<string, number>>;
    const table = data[from];
    const rate = table?.[to];
    if (typeof rate !== 'number') {
      return { status: 404, headers: noStore(), body: { ok: false, message: 'That currency pair was not in the free rate table.' } };
    }
    const body = {
      ok: true,
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      rate,
      date: data.date || '',
      source: 'https://github.com/fawazahmed0/exchange-api',
      disclaimer: 'Mid-market rate for planning. Not a fare and not a bank rate.',
    };
    ratesCache.set(cacheKey, { at: Date.now(), body });
    return { status: 200, headers: jsonHeaders(12 * 60 * 60), body };
  } catch {
    return { status: 502, headers: noStore(), body: { ok: false, message: 'The free rate service did not respond.' } };
  }
}

export async function dispatch(urlString: string, ctx: { ip?: string; origin?: string; method?: string; json?: unknown } = {}): Promise<HandlerResult> {
  const url = new URL(urlString, 'https://takeotrip.com');
  if (ctx.origin && !corsHeaders(ctx.origin)['access-control-allow-origin']) {
    return { status: 403, headers: noStore(), body: { ok: false, message: 'This origin is not allowed.' } };
  }
  const ip = ctx.ip || 'unknown';

  if (url.pathname.endsWith('/track')) {
    if (ctx.method === 'POST') {
      const payload = (ctx.json as Partial<TrackingEvent>) || {};
      recordEvent(payload, ip);
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true } };
    }
    return { status: 405, headers: noStore(), body: { ok: false, message: 'Method not allowed' } };
  }

  if (url.pathname.endsWith('/analytics')) {
    const summary = getAnalyticsSummary();
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, summary } };
  }

  // Admin CMS & Operations Endpoints
  if (url.pathname.endsWith('/admin/enquiries')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as any) || {};
      if (data.action === 'status' && data.id && data.status) {
        updateEnquiryStatus(data.id, data.status);
      } else if (data.action === 'add' || data.name || data.email) {
        addEnquiry(data);
      }
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, enquiries: getEnquiries() } };
    }
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, enquiries: getEnquiries() } };
  }

  if (url.pathname.endsWith('/enquire')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as any) || {};
      const created = addEnquiry(data);
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, enquiry: created } };
    }
    return { status: 405, headers: noStore(), body: { ok: false, message: 'Method not allowed' } };
  }

  if (url.pathname.endsWith('/admin/notice')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as Partial<NoticeBarConfig>) || {};
      const updated = updateNoticeConfig(data);
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, notice: updated } };
    }
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, notice: getNoticeConfig() } };
  }

  if (url.pathname.endsWith('/notice')) {
    return { status: 200, headers: { ...jsonHeaders(60), ...corsHeaders(ctx.origin) }, body: { ok: true, notice: getNoticeConfig() } };
  }

  if (url.pathname.endsWith('/admin/subscribers')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as any) || {};
      if (data.email) {
        addSubscriber(data.email, data.source || 'Admin Lead Capture');
      }
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, subscribers: getSubscribers() } };
    }
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, subscribers: getSubscribers() } };
  }

  if (url.pathname.endsWith('/subscribe')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as any) || {};
      if (data.email && typeof data.email === 'string') {
        const sub = addSubscriber(data.email, data.source || 'Website Newsletter');
        return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, subscriber: sub } };
      }
      return { status: 400, headers: noStore(), body: { ok: false, message: 'Email address is required.' } };
    }
    return { status: 405, headers: noStore(), body: { ok: false, message: 'Method not allowed' } };
  }

  if (url.pathname.endsWith('/admin/diagnostics')) {
    const diag = getSystemDiagnostics();
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, diagnostics: diag } };
  }

  if (url.pathname.endsWith('/admin/catalog')) {
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, catalog: HOLIDAY_CATALOG } };
  }

  if (url.pathname.endsWith('/admin/cache-purge')) {
    if (ctx.method === 'POST') {
      resetSearchCache();
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, message: 'Live flight and city search caches cleared.' } };
    }
    return { status: 405, headers: noStore(), body: { ok: false, message: 'Method not allowed' } };
  }

  // Pre-Flight Health Check Runner
  if (url.pathname.endsWith('/admin/preflight')) {
    const report = await runPreflightHealthCheck();
    return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, report } };
  }

  // Package Quoting Engine & Seasonal Markup Calculator
  if (url.pathname.endsWith('/admin/quote')) {
    if (ctx.method === 'POST') {
      const quote = calculatePackageQuote((ctx.json as any) || {});
      return { status: 200, headers: { ...noStore(), ...corsHeaders(ctx.origin) }, body: { ok: true, quote } };
    }
    return { status: 405, headers: noStore(), body: { ok: false, message: 'Method not allowed' } };
  }

  // Rate Limiter Security Monitor, Whitelist & Blacklist
  if (url.pathname.endsWith('/admin/ratelimit')) {
    if (ctx.method === 'POST') {
      const data = (ctx.json as any) || {};
      const { action, ip } = data;
      if (ip && typeof ip === 'string') {
        if (action === 'add_whitelist') addWhitelist(ip);
        else if (action === 'remove_whitelist') removeWhitelist(ip);
        else if (action === 'add_blacklist') addBlacklist(ip);
        else if (action === 'remove_blacklist') removeBlacklist(ip);
      }
      return {
        status: 200,
        headers: { ...noStore(), ...corsHeaders(ctx.origin) },
        body: {
          ok: true,
          logs: getRateLimitLogs(),
          whitelist: getWhitelist(),
          blacklist: getBlacklist(),
        },
      };
    }
    return {
      status: 200,
      headers: { ...noStore(), ...corsHeaders(ctx.origin) },
      body: {
        ok: true,
        logs: getRateLimitLogs(),
        whitelist: getWhitelist(),
        blacklist: getBlacklist(),
      },
    };
  }
  const bucket = url.pathname.endsWith('/places')
    ? 'places'
    : url.pathname.endsWith('/hotels')
      ? 'hotels'
      : url.pathname.endsWith('/rates')
        ? 'rates'
        : url.pathname.endsWith('/positions')
          ? 'positions'
          : url.pathname.endsWith('/alerts')
            ? 'alerts'
    : url.pathname.endsWith('/calendar')
      ? 'calendar'
      : url.pathname.endsWith('/city-fares')
        ? 'city-fares'
        : url.pathname.endsWith('/fx')
                ? 'fx'
                : url.pathname.endsWith('/deals')
                  ? 'deals'
                  : 'flights';
  const max = bucket === 'places' ? 60 : bucket === 'positions' ? 6 : bucket === 'alerts' ? 8 : bucket === 'calendar' || bucket === 'deals' || bucket === 'city-fares' ? 20 : 30;
  const gate = await allow(`${bucket}:${ip}`, max, 3600);
  if (!gate.ok) {
    return {
      status: 429,
      headers: { ...noStore(), 'retry-after': String(gate.retryAfter), 'x-rate-limit-scope': gate.scope },
      body: { ok: false, message: 'Too many requests from this network. Try again later.' },
    };
  }
  const result = url.pathname.endsWith('/places')
    ? await places(url.searchParams)
    : url.pathname.endsWith('/hotels')
      ? hotels(url.searchParams)
      : url.pathname.endsWith('/rates')
        ? await rates(url.searchParams)
        : url.pathname.endsWith('/positions')
          ? await positions()
            : url.pathname.endsWith('/alerts')
            ? await handleAlerts(url, { ip, method: ctx.method, json: ctx.json })
            : url.pathname.endsWith('/calendar')
              ? await calendar(url.searchParams)
              : url.pathname.endsWith('/city-fares')
                ? await cityFares(url.searchParams)
                : url.pathname.endsWith('/fx')
                ? await fx()
                : url.pathname.endsWith('/deals')
                  ? await deals(url.searchParams)
                  : await flights(url.searchParams);
  return { ...result, headers: { ...result.headers, ...corsHeaders(ctx.origin), 'x-rate-limit-scope': gate.scope } };
}
