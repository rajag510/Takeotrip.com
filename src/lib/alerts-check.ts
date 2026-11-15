import { dueAlerts } from './alert-http.js';
import { alertsReady } from './alerts.js';
import { siteOrigin } from './env.js';
import { searchFlights } from './flight-search.js';
import { createNotifier } from './visa/notify.js';

function departFor(month: string | null): string {
  const now = new Date();
  return month ? `${month}-15` : now.toISOString().slice(0, 10);
}

/** Daily fare-alert mail. Skips when Resend or Supabase is not configured. */
export async function runAlertsCheck(): Promise<{ ok: true; skipped?: true; sent?: number }> {
  if (!alertsReady()) return { ok: true, skipped: true };
  const rows = await dueAlerts();
  const notifier = createNotifier();
  let sent = 0;
  for (const row of rows) {
    const recent = row.last_notified_at && Date.now() - Date.parse(row.last_notified_at) < 7 * 24 * 60 * 60 * 1000;
    if (recent) continue;
    const depart = departFor(row.month);
    const backDate = new Date(`${depart}T00:00:00Z`);
    backDate.setUTCDate(backDate.getUTCDate() + 7);
    const back = backDate.toISOString().slice(0, 10);
    const result = await searchFlights({
      origin: row.origin,
      destination: row.destination,
      depart,
      returnDate: back,
      adults: 1,
      currency: 'INR',
      trip: 'round',
      subid: 'takeotrip-alert',
    });
    if (result.source !== 'live' || !result.results[0]) continue;
    const price = result.results[0].price;
    if (row.target_price && price > row.target_price) continue;
    const mailed = await notifier.email({
      to: row.email,
      subject: `Cached fare ${row.origin} to ${row.destination}`,
      text: `A cached round-trip fare for one adult is about INR ${price}. This is not a live checkout price and can change. Search: ${siteOrigin()}/search?origin=${row.origin}&destination=${row.destination}&depart=${depart}&return=${back}&adults=1&trip=round&currency=INR&subid=takeotrip-alert`,
    });
    if (!mailed) continue;
    sent += 1;
    const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
    await fetch(`${url}/rest/v1/fare_alerts?id=eq.${encodeURIComponent(row.id)}`, {
      method: 'PATCH',
      headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'return=minimal' },
      body: JSON.stringify({ last_notified_at: new Date().toISOString(), last_price: price }),
    });
  }
  return { ok: true, sent };
}
