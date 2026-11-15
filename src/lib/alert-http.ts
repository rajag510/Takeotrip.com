import { alertsReady, hashAlertToken, newAlertToken, parseAlertDraft } from './alerts.js';
import { siteOrigin } from './env.js';
import { createNotifier } from './visa/notify.js';

type Row = {
  id: string;
  email: string;
  origin: string;
  destination: string;
  month: string | null;
  target_price: number | null;
  status: string;
  confirm_hash: string;
  unsub_hash: string;
  last_notified_at: string | null;
  last_price: number | null;
};

function supabase() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return { url, key };
}

function sbHeaders(key: string, prefer?: string) {
  return {
    apikey: key,
    authorization: `Bearer ${key}`,
    'content-type': 'application/json',
    ...(prefer ? { prefer } : {}),
  };
}

async function turnstileOk(token: string, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY || '';
  if (!secret) return true;
  const body = new URLSearchParams({ secret, response: token, remoteip: ip });
  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
  const result = await response.json() as { success?: boolean };
  return Boolean(result.success);
}

export async function handleAlerts(url: URL, ctx: { ip: string; method?: string; json?: unknown }): Promise<{ status: number; headers: Record<string, string>; body: unknown }> {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  const op = url.searchParams.get('op');
  if ((ctx.method || 'GET') === 'GET' && !op) {
    return { status: 200, headers, body: { ok: true, enabled: alertsReady() } };
  }
  if (!alertsReady()) {
    return { status: 503, headers, body: { ok: false, enabled: false, message: 'Fare alerts are coming soon.' } };
  }
  const { url: base, key } = supabase();
  if (op === 'confirm' || op === 'unsubscribe') {
    const token = url.searchParams.get('token') || '';
    if (token.length < 20) return { status: 400, headers, body: { ok: false, message: 'That link is not valid.' } };
    const column = op === 'confirm' ? 'confirm_hash' : 'unsub_hash';
    const hashed = hashAlertToken(token);
    const found = await fetch(`${base}/rest/v1/fare_alerts?${column}=eq.${encodeURIComponent(hashed)}&select=id,status`, { headers: sbHeaders(key) });
    if (!found.ok) return { status: 502, headers, body: { ok: false, message: 'Could not update the alert.' } };
    const rows = await found.json() as { id: string; status: string }[];
    const row = rows[0];
    if (!row) return { status: 404, headers, body: { ok: false, message: 'That link is not valid.' } };
    const patch = op === 'confirm'
      ? { status: 'active', confirmed_at: new Date().toISOString() }
      : { status: 'unsubscribed' };
    const saved = await fetch(`${base}/rest/v1/fare_alerts?id=eq.${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: sbHeaders(key, 'return=minimal'),
      body: JSON.stringify(patch),
    });
    if (!saved.ok) return { status: 502, headers, body: { ok: false, message: 'Could not update the alert.' } };
    return { status: 200, headers, body: { ok: true, status: patch.status } };
  }
  if ((ctx.method || 'GET') !== 'POST') return { status: 405, headers, body: { ok: false, message: 'Use the form.' } };
  const body = (ctx.json || {}) as Record<string, unknown>;
  const parsed = parseAlertDraft(body);
  if (!parsed.ok) return { status: 400, headers, body: { ok: false, message: parsed.message } };
  if (!(await turnstileOk(String(body.turnstile || ''), ctx.ip))) {
    return { status: 400, headers, body: { ok: false, message: 'Captcha was not accepted.' } };
  }
  const confirm = newAlertToken();
  const unsub = newAlertToken();
  const id = newAlertToken();
  const record = {
    id,
    email: parsed.draft.email,
    origin: parsed.draft.origin,
    destination: parsed.draft.destination,
    month: parsed.draft.month,
    target_price: parsed.draft.targetPrice,
    currency: 'INR',
    status: 'pending',
    confirm_hash: hashAlertToken(confirm),
    unsub_hash: hashAlertToken(unsub),
  };
  const inserted = await fetch(`${base}/rest/v1/fare_alerts`, {
    method: 'POST',
    headers: sbHeaders(key, 'return=minimal'),
    body: JSON.stringify(record),
  });
  if (!inserted.ok) return { status: 502, headers, body: { ok: false, message: 'Could not save that alert.' } };
  const origin = siteOrigin();
  const mailed = await createNotifier().email({
    to: parsed.draft.email,
    subject: 'Confirm your Takeotrip fare alert',
    text: [
      `Confirm an alert for cached ${parsed.draft.origin} to ${parsed.draft.destination} fares.`,
      'These are cached Travelpayouts prices, not a live checkout fare.',
      `Confirm: ${origin}/api/alerts?op=confirm&token=${confirm}`,
      `Unsubscribe: ${origin}/api/alerts?op=unsubscribe&token=${unsub}`,
    ].join('\n'),
  });
  if (!mailed) {
    await fetch(`${base}/rest/v1/fare_alerts?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: sbHeaders(key) });
    return { status: 503, headers, body: { ok: false, message: 'Fare alerts are coming soon.' } };
  }
  return { status: 200, headers, body: { ok: true, message: 'Check your email to confirm. Nothing is watched until you do.' } };
}

export async function dueAlerts(): Promise<Row[]> {
  if (!alertsReady()) return [];
  const { url, key } = supabase();
  const response = await fetch(`${url}/rest/v1/fare_alerts?status=eq.active&select=id,email,origin,destination,month,target_price,status,confirm_hash,unsub_hash,last_notified_at,last_price`, {
    headers: sbHeaders(key),
  });
  if (!response.ok) return [];
  return await response.json() as Row[];
}

export type { Row as AlertRow };
