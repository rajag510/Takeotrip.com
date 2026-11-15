/**
 * Browser cross-origin API access.
 * Same-origin navigations and server calls often send no Origin; those are not
 * treated as cross-origin. A present Origin must match the allowlist.
 * www is not allowed unless CORS_ALLOW_WWW=1, because the canonical site is the apex.
 * Localhost is allowed only when VERCEL and CF_PAGES are unset.
 */

import { hostedRuntime } from './runtime.js';

export function allowedOrigin(origin: string | undefined): string | null {
  if (!origin) return null;
  const site = (process.env.SITE_URL || 'https://takeotrip.com').replace(/\/$/, '');
  const list = [site];
  if (process.env.CORS_ALLOW_WWW === '1' && site === 'https://takeotrip.com') list.push('https://www.takeotrip.com');
  if (!hostedRuntime()) {
    list.push('http://127.0.0.1:4177', 'http://localhost:4177');
  }
  return list.includes(origin) ? origin : null;
}

export function corsHeaders(origin: string | undefined): Record<string, string> {
  const allowed = allowedOrigin(origin);
  if (!allowed) return {};
  return { 'access-control-allow-origin': allowed, vary: 'Origin' };
}
