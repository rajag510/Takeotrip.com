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

export function hotellookUrl(input: {
  destination: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  marker: string;
  subid: string;
}): string {
  const url = new URL('https://search.hotellook.com/hotels');
  url.searchParams.set('destination', input.destination.slice(0, 80));
  url.searchParams.set('checkIn', input.checkIn);
  url.searchParams.set('checkOut', input.checkOut);
  url.searchParams.set('adults', String(Math.min(9, Math.max(1, input.adults))));
  if (input.marker) url.searchParams.set('marker', input.marker);
  url.searchParams.set('sub_id', sanitizeSubid(input.subid));
  return url.toString();
}
