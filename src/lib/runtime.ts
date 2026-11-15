/**
 * Host detection for the shared API.
 * Vercel sets VERCEL=1. Cloudflare Pages sets CF_PAGES=1.
 * Local `astro dev` leaves both unset, which keeps the dev file store and localhost CORS.
 */

export function onVercel(): boolean {
  const value = process.env.VERCEL;
  return value === '1' || value === 'true';
}

export function onCloudflare(): boolean {
  const value = process.env.CF_PAGES;
  return value === '1' || value === 'true';
}

/** True on either host, including preview deployments. */
export function hostedRuntime(): boolean {
  return onVercel() || onCloudflare();
}

function header(headers: Record<string, string | undefined>, name: string): string {
  if (typeof headers[name] === 'string') return headers[name];
  const key = Object.keys(headers).find((item) => item.toLowerCase() === name);
  return key && typeof headers[key] === 'string' ? headers[key] : '';
}

/**
 * Cron callers must present CRON_SECRET.
 * Vercel Cron and the Cloudflare schedule Worker send `Authorization: Bearer`.
 * A manual call can send `x-cron-secret` instead. A bare schedule header is not trusted.
 */
export function cronAuthorized(headers: Record<string, string | undefined>): boolean {
  const secret = process.env.CRON_SECRET || '';
  if (!secret) return false;
  const provided = header(headers, 'x-cron-secret');
  const auth = header(headers, 'authorization');
  const bearer = auth.slice(0, 7).toLowerCase() === 'bearer ' ? auth.slice(7).trim() : '';
  return provided === secret || bearer === secret;
}
