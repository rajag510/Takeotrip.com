import { createHash, randomBytes } from 'node:crypto';
import { parsePlaceCode } from './places.js';

export type AlertDraft = {
  email: string;
  origin: string;
  destination: string;
  month: string | null;
  targetPrice: number | null;
};

export function alertsReady(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(
    env.RESEND_API_KEY
    && env.VISA_EMAIL_FROM
    && env.SUPABASE_URL
    && env.SUPABASE_SERVICE_ROLE_KEY
    && env.TRAVELPAYOUTS_TOKEN,
  );
}

export function hashAlertToken(token: string): string {
  return createHash('sha256').update(token).digest('base64url');
}

export function newAlertToken(): string {
  return randomBytes(24).toString('base64url');
}

export function parseAlertDraft(input: {
  email?: unknown;
  origin?: unknown;
  destination?: unknown;
  month?: unknown;
  targetPrice?: unknown;
  website?: unknown;
}): { ok: true; draft: AlertDraft } | { ok: false; message: string } {
  if (typeof input.website === 'string' && input.website.trim()) {
    return { ok: false, message: 'Could not save that alert.' };
  }
  const email = String(input.email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 120) {
    return { ok: false, message: 'Enter a valid email address.' };
  }
  const origin = parsePlaceCode(String(input.origin || ''));
  const destination = parsePlaceCode(String(input.destination || ''));
  if (!origin || !destination || origin === destination) {
    return { ok: false, message: 'Choose two different cities, or use 3-letter codes.' };
  }
  const monthRaw = String(input.month || '').trim();
  let month: string | null = null;
  if (monthRaw) {
    if (!/^\d{4}-\d{2}$/.test(monthRaw)) return { ok: false, message: 'Use a month as YYYY-MM, or leave it blank.' };
    month = monthRaw;
  }
  let targetPrice: number | null = null;
  if (input.targetPrice !== undefined && input.targetPrice !== null && String(input.targetPrice).trim() !== '') {
    const price = Number(input.targetPrice);
    if (!Number.isInteger(price) || price < 1000 || price > 500000) {
      return { ok: false, message: 'A target price, if you set one, should be a whole number of rupees.' };
    }
    targetPrice = price;
  }
  return { ok: true, draft: { email, origin, destination, month, targetPrice } };
}
