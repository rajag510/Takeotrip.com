/**
 * Pure URL builders. The marker is passed in by server code.
 * Do not read TRAVELPAYOUTS_TOKEN here — this file is safe to import from the browser.
 */

export type TripType = 'oneway' | 'round';

export function sanitizeSubid(value: string): string {
  const clean = value.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 48);
  return clean || 'takeotrip';
}

export function formatDDMM(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}${month}`;
}

export function buildSearchPath(input: {
  origin: string;
  destination: string;
  depart: string;
  returnDate?: string;
  adults: number;
  trip: TripType;
}): string {
  const adults = Math.min(9, Math.max(1, input.adults));
  const back = input.trip === 'round' && input.returnDate ? formatDDMM(input.returnDate) : '';
  return `/search/${input.origin}${formatDDMM(input.depart)}${input.destination}${back}${adults}`;
}

/** Aviasales link with marker and sub_id. Marker may be empty in sample mode. */
export function buildBookUrl(linkOrPath: string, marker: string, subid: string): string {
  const base = linkOrPath.startsWith('http')
    ? new URL(linkOrPath)
    : new URL(linkOrPath.startsWith('/') ? linkOrPath : `/${linkOrPath}`, 'https://www.aviasales.com');
  if (base.hostname !== 'www.aviasales.com' && base.hostname !== 'aviasales.com') {
    return 'https://www.aviasales.com';
  }
  if (marker) base.searchParams.set('marker', marker);
  base.searchParams.set('sub_id', sanitizeSubid(subid));
  return base.toString();
}

/** One-way Aviasales search for a calendar day. Marker is omitted when empty. */
export function aviasalesDayUrl(input: {
  origin: string;
  destination: string;
  depart: string;
  marker: string;
  subid: string;
}): string {
  const path = buildSearchPath({
    origin: input.origin,
    destination: input.destination,
    depart: input.depart,
    adults: 1,
    trip: 'oneway',
  });
  return buildBookUrl(path, input.marker, input.subid);
}

/**
 * Booking.com campaign id in Travelpayouts' own deeplink example:
 * https://support.travelpayouts.com/hc/en-us/articles/360018078000
 * Hotellook closed on 20 October 2025. Override with TRAVELPAYOUTS_HOTEL_PROGRAM.
 */
export const DEFAULT_BOOKING_PROGRAM = '2076';

/** Travelpayouts deeplink to a Booking.com city search. Without a marker, the Booking.com search opens directly. */
export function hotelPartnerUrl(input: {
  destination: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  marker: string;
  subid: string;
  program?: string;
  aid?: string;
}): string {
  const search = new URL('https://www.booking.com/searchresults.html');
  search.searchParams.set('ss', input.destination.slice(0, 80));
  search.searchParams.set('checkin', input.checkIn);
  search.searchParams.set('checkout', input.checkOut);
  search.searchParams.set('group_adults', String(Math.min(9, Math.max(1, input.adults))));
  search.searchParams.set('no_rooms', '1');
  search.searchParams.set('selected_currency', 'INR');
  const aid = (input.aid || '').replace(/[^\d]/g, '');
  if (aid) search.searchParams.set('aid', aid);
  search.searchParams.set('label', sanitizeSubid(input.subid));
  const marker = input.marker.trim();
  if (!marker) return search.toString();
  const program = (input.program || '').replace(/[^\d]/g, '') || DEFAULT_BOOKING_PROGRAM;
  const wrap = new URL('https://tp.media/r');
  wrap.searchParams.set('marker', marker);
  wrap.searchParams.set('p', program);
  wrap.searchParams.set('u', search.toString());
  return wrap.toString();
}
