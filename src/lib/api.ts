import { runAlertsCheck } from './alerts-check.js';
import { dispatch, type HandlerResult } from './handlers.js';
import { clientIp } from './limit.js';
import { cronAuthorized } from './runtime.js';
import { handleVisa, type VisaResponse } from './visa/http.js';

const PATH_PARAM = '__takeotrip_path';

function headerRecord(request: Request): Record<string, string | undefined> {
  const headers: Record<string, string | undefined> = {};
  request.headers.forEach((value, key) => {
    headers[key.toLowerCase()] = value;
  });
  return headers;
}

/** Vercel rewrites /api/* onto /api and keeps the real path in a query field. */
export function apiPathname(request: Request): { pathname: string; search: string } {
  const url = new URL(request.url);
  const bare = url.pathname.replace(/\/$/, '') || '/';
  const hinted = url.searchParams.get(PATH_PARAM);
  url.searchParams.delete(PATH_PARAM);
  const search = url.searchParams.toString();
  if ((bare === '/api' || bare === '/api/index') && hinted) {
    const suffix = hinted.replace(/^\/+/, '').replace(/\/$/, '');
    return { pathname: suffix ? `/api/${suffix}` : '/api', search };
  }
  return { pathname: bare, search };
}

function jsonResult(result: HandlerResult): Response {
  if (result.status >= 300 && result.status < 400) {
    return new Response(null, { status: result.status, headers: result.headers });
  }
  return new Response(JSON.stringify(result.body ?? {}), { status: result.status, headers: result.headers });
}

function visaResult(result: VisaResponse): Response {
  const headers = new Headers(result.headers);
  if (result.cookies) for (const cookie of result.cookies) headers.append('set-cookie', cookie);
  if (result.raw) return new Response(new Uint8Array(result.raw), { status: result.status, headers });
  return new Response(JSON.stringify(result.body ?? {}), { status: result.status, headers });
}

async function route(request: Request): Promise<Response> {
  const { pathname, search } = apiPathname(request);
  const headers = headerRecord(request);
  if (pathname === '/api/alerts-check') {
    if (!cronAuthorized(headers)) {
      return new Response(JSON.stringify({ ok: false }), {
        status: 401,
        headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
      });
    }
    const body = await runAlertsCheck();
    return new Response(JSON.stringify(body), {
      status: 200,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  if (pathname === '/api/visa' || pathname.startsWith('/api/visa/')) {
    const bytes = new Uint8Array(await request.arrayBuffer());
    const result = await handleVisa({
      method: request.method,
      url: `${pathname}${search ? `?${search}` : ''}`,
      headers,
      body: Buffer.from(bytes),
      ip: clientIp(headers),
    });
    return visaResult(result);
  }
  let json: unknown;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    const text = new TextDecoder().decode(await request.arrayBuffer());
    if (text) {
      try { json = JSON.parse(text); } catch { json = {}; }
    }
  }
  const result = await dispatch(`${pathname}${search ? `?${search}` : ''}`, {
    ip: clientIp(headers),
    origin: headers.origin,
    method: request.method,
    json,
  });
  return jsonResult(result);
}

/** One Web handler for every /api/* URL. Adapters on Vercel and Cloudflare call this. */
export async function handleApi(request: Request): Promise<Response> {
  try {
    return await route(request);
  } catch (error) {
    console.error('[takeotrip] api failed', error instanceof Error ? error.name : 'error');
    return new Response(JSON.stringify({ ok: false, error: 'server_error', message: 'The request failed.' }), {
      status: 500,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
}
