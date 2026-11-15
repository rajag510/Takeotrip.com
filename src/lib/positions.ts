/**
 * OpenSky's published terms require a written licence for commercial use and for
 * operational REST API use. Takeotrip is a commercial site, so the feed stays off
 * until OPENSKY_COMMERCIAL_OK=1. airplanes.live terms were not readable here, so
 * that host is not called either. This module never invents aircraft.
 */
export function positionAccess(env: NodeJS.ProcessEnv = process.env):
  | { allowed: true }
  | { allowed: false; message: string } {
  if (env.OPENSKY_COMMERCIAL_OK === '1') return { allowed: true };
  return {
    allowed: false,
    message: 'Live positions are off. OpenSky requires a written licence before a commercial site may use the feed. airplanes.live was not confirmed either. No sample aircraft are shown.',
  };
}

export type Position = {
  icao24: string;
  latitude: number;
  longitude: number;
  altitude: number | null;
  onGround: boolean;
};

/** OpenSky state vector indexes used here. Callsign is ignored on purpose. */
export function mapStates(states: unknown): Position[] {
  if (!Array.isArray(states)) return [];
  const out: Position[] = [];
  for (const row of states) {
    if (!Array.isArray(row) || row.length < 9) continue;
    const icao24 = typeof row[0] === 'string' ? row[0] : '';
    const longitude = typeof row[5] === 'number' ? row[5] : null;
    const latitude = typeof row[6] === 'number' ? row[6] : null;
    if (!icao24 || latitude === null || longitude === null) continue;
    out.push({
      icao24,
      latitude,
      longitude,
      altitude: typeof row[7] === 'number' ? row[7] : null,
      onGround: Boolean(row[8]),
    });
    if (out.length >= 40) break;
  }
  return out;
}
