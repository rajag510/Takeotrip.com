/** Server-only. Bracket access so Vite does not inline the value into client bundles. */
export function env(name: string): string {
  const value = process.env[name];
  return typeof value === 'string' ? value.trim() : '';
}

export function siteOrigin(site?: URL | string | null): string {
  if (site) return site.toString().replace(/\/$/, '');
  return (env('SITE_URL') || 'https://takeotrip.com').replace(/\/$/, '');
}

/** Owner-reported affiliate count. Hidden when unset. Not a live tracker. */
export function bookingsCount(): number | null {
  const raw = env('BOOKINGS_COUNT');
  if (!/^\d+$/.test(raw)) return null;
  const count = Number(raw);
  return count > 0 ? count : null;
}

export function contactEmail(): string | null {
  const value = env('CONTACT_EMAIL');
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? value : null;
}
