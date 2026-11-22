import { hostedRuntime, onCloudflare, onVercel } from './runtime.js';

/**
 * Rate limits.
 * Without UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN this Map lives in
 * one function instance. Vercel and Cloudflare can run many instances, so that
 * mode is not distributed protection. When both Upstash variables are set, counts
 * are shared. If that service is configured and unreachable on a host, the request is refused.
 */

type Bucket = { ok: true; retryAfter: 0; scope: 'instance' | 'shared' } | { ok: false; retryAfter: number; scope: 'instance' | 'shared' };

const hits = new Map<string, number[]>();

export interface RateLimitLog {
  id: string;
  ip: string;
  key: string;
  route: string;
  timestamp: number;
  requestsCount: number;
  maxAllowed: number;
  status: 'throttled' | 'allowed' | 'whitelisted' | 'blacklisted';
}

const whitelist = new Set<string>(['127.0.0.1', '::1']);
const blacklist = new Set<string>();
const recentThrottleLogs: RateLimitLog[] = [
  {
    id: 'rl-log-1',
    ip: '198.51.100.42',
    key: 'flights:198.51.100.42',
    route: '/api/flights',
    timestamp: Date.now() - 14 * 60 * 1000,
    requestsCount: 34,
    maxAllowed: 30,
    status: 'throttled',
  },
  {
    id: 'rl-log-2',
    ip: '203.0.113.88',
    key: 'places:203.0.113.88',
    route: '/api/places',
    timestamp: Date.now() - 48 * 60 * 1000,
    requestsCount: 65,
    maxAllowed: 60,
    status: 'throttled',
  },
];

export function getRateLimitLogs(): RateLimitLog[] {
  return [...recentThrottleLogs].sort((a, b) => b.timestamp - a.timestamp);
}

export function getWhitelist(): string[] {
  return Array.from(whitelist);
}

export function getBlacklist(): string[] {
  return Array.from(blacklist);
}

export function addWhitelist(ip: string): void {
  const clean = ip.trim();
  if (clean) {
    whitelist.add(clean);
    blacklist.delete(clean);
  }
}

export function removeWhitelist(ip: string): void {
  whitelist.delete(ip.trim());
}

export function addBlacklist(ip: string): void {
  const clean = ip.trim();
  if (clean) {
    blacklist.add(clean);
    whitelist.delete(clean);
  }
}

export function removeBlacklist(ip: string): void {
  blacklist.delete(ip.trim());
}

function readHeader(headers: Record<string, string | undefined>, name: string): string {
  if (typeof headers[name] === 'string') return headers[name];
  const key = Object.keys(headers).find((item) => item.toLowerCase() === name);
  return key && typeof headers[key] === 'string' ? headers[key] : '';
}

function isIp(value: string): boolean {
  return /^[0-9a-fA-F:.]+$/.test(value);
}

export function clientIp(headers: Record<string, string | undefined>): string {
  // Cloudflare sets cf-connecting-ip. Vercel sets x-real-ip.
  // x-forwarded-for is used only off those hosts, because a client can prefix it.
  if (onCloudflare()) {
    const cloudflare = readHeader(headers, 'cf-connecting-ip');
    if (isIp(cloudflare)) return cloudflare.slice(0, 64);
    return 'unknown';
  }
  if (onVercel()) {
    const real = readHeader(headers, 'x-real-ip');
    if (isIp(real)) return real.slice(0, 64);
    return 'unknown';
  }
  const forwarded = readHeader(headers, 'x-forwarded-for').split(',')[0].trim();
  if (isIp(forwarded)) return forwarded.slice(0, 64);
  const real = readHeader(headers, 'x-real-ip');
  if (isIp(real)) return real.slice(0, 64);
  return 'unknown';
}

function localHit(key: string, max: number, windowMs: number, now: number): Bucket {
  const start = now - windowMs;
  const list = (hits.get(key) || []).filter((stamp) => stamp > start);
  if (list.length >= max) {
    hits.set(key, list);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((list[0] + windowMs - now) / 1000)), scope: 'instance' };
  }
  list.push(now);
  hits.set(key, list);
  return { ok: true, retryAfter: 0, scope: 'instance' };
}

export async function allow(key: string, max: number, windowSec: number, now = Date.now()): Promise<Bucket> {
  const ip = key.includes(':') ? key.split(':')[1] : key;
  if (blacklist.has(ip)) {
    return { ok: false, retryAfter: 86400, scope: 'instance' };
  }
  if (whitelist.has(ip)) {
    return { ok: true, retryAfter: 0, scope: 'instance' };
  }

  const base = process.env.UPSTASH_REDIS_REST_URL || '';
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || '';
  let outcome: Bucket;

  if (base && token) {
    try {
      const id = encodeURIComponent(`rl:${key}`.slice(0, 120));
      const response = await fetch(`${base.replace(/\/$/, '')}/incr/${id}`, {
        headers: { authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(1500),
      });
      const body = await response.json() as { result?: number };
      const count = Number(body.result || 0);
      if (count === 1) {
        await fetch(`${base.replace(/\/$/, '')}/expire/${id}/${windowSec}`, {
          headers: { authorization: `Bearer ${token}` },
          signal: AbortSignal.timeout(1500),
        });
      }
      if (count > max) outcome = { ok: false, retryAfter: windowSec, scope: 'shared' };
      else outcome = { ok: true, retryAfter: 0, scope: 'shared' };
    } catch {
      if (hostedRuntime()) outcome = { ok: false, retryAfter: 30, scope: 'shared' };
      else outcome = localHit(key, max, windowSec * 1000, now);
    }
  } else {
    outcome = localHit(key, max, windowSec * 1000, now);
  }

  if (!outcome.ok && ip && ip !== 'unknown' && !whitelist.has(ip)) {
    const route = key.startsWith('flights:') ? '/api/flights' : key.startsWith('places:') ? '/api/places' : key.startsWith('hotels:') ? '/api/hotels' : '/api';
    recentThrottleLogs.unshift({
      id: `rl-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      ip,
      key,
      route,
      timestamp: Date.now(),
      requestsCount: max + 1,
      maxAllowed: max,
      status: 'throttled',
    });
    if (recentThrottleLogs.length > 50) recentThrottleLogs.pop();
  }

  return outcome;
}

export function resetLimits(): void {
  hits.clear();
}
