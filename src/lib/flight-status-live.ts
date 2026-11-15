import type { StatusLink } from './flight-status.js';

/** Shape a later paid feed can return. The official airline link stays the fallback. */
export type InPageStatus = {
  provider: 'aerodatabox' | 'flightradar24';
  flight: string;
  summary: string;
  fallback: StatusLink;
};

/**
 * Seam for a future Netlify Function. That function may read AERODATABOX_KEY
 * on the server. This build does not call AeroDataBox, Flightradar24, or any
 * other status host, whether or not a key is present.
 */
export function liveFlightStatus(_flight: string): null {
  return null;
}
