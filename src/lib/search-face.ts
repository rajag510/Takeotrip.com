import type { Place } from './places.js';

export type DateFace = { weekday: string; day: string; month: string };

/** Calendar date only. UTC so the weekday matches the YYYY-MM-DD the form submits. */
export function dateFace(iso: string): DateFace | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return {
    weekday: new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' }).format(date),
    day: String(date.getUTCDate()),
    month: new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date),
  };
}

export type SuggestionView = {
  code: string;
  label: string;
  city: string;
  detail: string;
};

/** Visible row for a place. `label` is what the field stores until submit rewrites it to the code. */
export function suggestionView(place: Place): SuggestionView {
  const airport = place.type === 'airport' && place.name !== place.city ? place.name : '';
  return {
    code: place.code,
    label: `${place.city} (${place.code})`,
    city: place.city,
    detail: airport ? `${airport} · ${place.country}` : place.country,
  };
}
