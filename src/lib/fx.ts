/** ECB reference rates via Frankfurter. Daily, not a live tick. No network calls in this file. */

/** Nine ECB currencies plus the dirham, which is derived from the dollar peg below. */
export const TRACKED_VS_INR = ['USD', 'EUR', 'GBP', 'AED', 'SGD', 'THB', 'MYR', 'AUD', 'CAD', 'JPY'] as const;

/**
 * Central Bank of the UAE exchange-rate table lists the US dollar at 3.6725.
 * Domestic market operations intervene at 3.672 when buying dollars and 3.673 when selling.
 * https://centralbank.ae/en/forex-eibor/exchange-rates/
 * https://centralbank.ae/en/our-operations/monetary-policy-and-domestic-markets/domestic-market-operations/
 */
export const AED_PER_USD = 3.6725;
export const AED_PEG_URL = 'https://centralbank.ae/en/forex-eibor/exchange-rates/';
export const AED_PEG_LABEL = 'Derived from the official USD peg';

export const CURRENCY_NAMES: Record<string, string> = {
  AUD: 'Australian dollar',
  BRL: 'Brazilian real',
  CAD: 'Canadian dollar',
  CHF: 'Swiss franc',
  CNY: 'Chinese yuan',
  CZK: 'Czech koruna',
  DKK: 'Danish krone',
  EUR: 'Euro',
  AED: 'UAE dirham',
  GBP: 'Pound sterling',
  HKD: 'Hong Kong dollar',
  HUF: 'Hungarian forint',
  IDR: 'Indonesian rupiah',
  ILS: 'Israeli shekel',
  INR: 'Indian rupee',
  ISK: 'Icelandic krona',
  JPY: 'Japanese yen',
  KRW: 'South Korean won',
  MXN: 'Mexican peso',
  MYR: 'Malaysian ringgit',
  NOK: 'Norwegian krone',
  NZD: 'New Zealand dollar',
  PHP: 'Philippine peso',
  PLN: 'Polish zloty',
  RON: 'Romanian leu',
  SEK: 'Swedish krona',
  SGD: 'Singapore dollar',
  THB: 'Thai baht',
  TRY: 'Turkish lira',
  USD: 'US dollar',
  ZAR: 'South African rand',
};

export const FX_DISCLAIMER = 'Reference rates, updated once each business day. Not a buying or selling rate; banks and forex cards charge a markup.';

export const CURRENCY_FACE: Record<string, { flag: string; symbol: string }> = {
  INR: { flag: '🇮🇳', symbol: '₹' },
  USD: { flag: '🇺🇸', symbol: '$' },
  EUR: { flag: '🇪🇺', symbol: '€' },
  GBP: { flag: '🇬🇧', symbol: '£' },
  AED: { flag: '🇦🇪', symbol: 'د.إ' },
  SGD: { flag: '🇸🇬', symbol: 'S$' },
  THB: { flag: '🇹🇭', symbol: '฿' },
  MYR: { flag: '🇲🇾', symbol: 'RM' },
  AUD: { flag: '🇦🇺', symbol: 'A$' },
  CAD: { flag: '🇨🇦', symbol: 'C$' },
  JPY: { flag: '🇯🇵', symbol: '¥' },
};

export function currencyFace(code: string): { flag: string; symbol: string } {
  return CURRENCY_FACE[code] || { flag: '', symbol: code };
}

/** Rupees for one dirham, from the ECB dollar rate and the published 3.6725 peg. */
export function aedInrPerUnit(usdInr: number | null): number | null {
  if (usdInr === null || !Number.isFinite(usdInr) || usdInr <= 0) return null;
  return usdInr / AED_PER_USD;
}

export type FxObservation = { date: string; rates: Record<string, number> };

export function parseEcbRows(data: unknown): { date: string; quote: string; rate: number }[] {
  if (!Array.isArray(data)) return [];
  const rows: { date: string; quote: string; rate: number }[] = [];
  for (const row of data) {
    if (!row || typeof row !== 'object') continue;
    const item = row as { date?: unknown; base?: unknown; quote?: unknown; rate?: unknown };
    if (item.base !== 'INR') continue;
    if (typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) continue;
    if (typeof item.quote !== 'string' || !/^[A-Z]{3}$/.test(item.quote)) continue;
    if (typeof item.rate !== 'number' || !Number.isFinite(item.rate) || item.rate <= 0) continue;
    rows.push({ date: item.date, quote: item.quote, rate: item.rate });
  }
  return rows;
}

/** Latest ECB date, and the previous date in the same response. Missing history stays empty. */
export function observations(rows: { date: string; quote: string; rate: number }[]): { latest: FxObservation; previous: FxObservation | null } | null {
  const byDate = new Map<string, Record<string, number>>();
  for (const row of rows) {
    const bag = byDate.get(row.date) || {};
    bag[row.quote] = row.rate;
    byDate.set(row.date, bag);
  }
  const dates = [...byDate.keys()].sort();
  const latestDate = dates.at(-1);
  if (!latestDate) return null;
  const previousDate = dates.at(-2) || null;
  return {
    latest: { date: latestDate, rates: byDate.get(latestDate) || {} },
    previous: previousDate ? { date: previousDate, rates: byDate.get(previousDate) || {} } : null,
  };
}

/** How many INR one unit of `code` is worth, from ECB's INR-base quote. */
export function inrPerUnit(ratesPerInr: Record<string, number>, code: string): number | null {
  if (code === 'INR') return 1;
  const perInr = ratesPerInr[code];
  if (typeof perInr !== 'number' || perInr <= 0) return null;
  return 1 / perInr;
}

export function convertAmount(amount: number, from: string, to: string, ratesPerInr: Record<string, number>): number | null {
  if (!Number.isFinite(amount) || amount < 0 || amount > 1_000_000_000_000) return null;
  const fromInr = inrPerUnit(ratesPerInr, from);
  const toInr = inrPerUnit(ratesPerInr, to);
  if (fromInr === null || toInr === null || toInr === 0) return null;
  return (amount * fromInr) / toInr;
}

/** Percent move of the INR value. Null when the earlier rate was not supplied. */
export function percentChange(latestInr: number | null, previousInr: number | null): number | null {
  if (latestInr === null || previousInr === null || previousInr === 0) return null;
  return ((latestInr - previousInr) / previousInr) * 100;
}

export type PopularCard = {
  code: string;
  name: string;
  symbol: string;
  flag: string;
  inrPerUnit: number | null;
  previousDate: string | null;
  changePercent: number | null;
  derived: boolean;
};

export function popularCards(latest: FxObservation, previous: FxObservation | null): PopularCard[] {
  const cards: PopularCard[] = [];
  for (const code of TRACKED_VS_INR) {
    const face = currencyFace(code);
    if (code === 'AED') {
      const inr = aedInrPerUnit(inrPerUnit(latest.rates, 'USD'));
      if (inr === null) continue;
      cards.push({
        code,
        name: CURRENCY_NAMES.AED,
        symbol: face.symbol,
        flag: face.flag,
        inrPerUnit: inr,
        previousDate: null,
        changePercent: null,
        derived: true,
      });
      continue;
    }
    const inr = inrPerUnit(latest.rates, code);
    if (inr === null) continue;
    const previousInr = previous ? inrPerUnit(previous.rates, code) : null;
    cards.push({
      code,
      name: CURRENCY_NAMES[code] || code,
      symbol: face.symbol,
      flag: face.flag,
      inrPerUnit: inr,
      previousDate: previousInr === null ? null : previous?.date || null,
      changePercent: percentChange(inr, previousInr),
      derived: false,
    });
  }
  return cards;
}

export function formatIst(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return `${formatted} IST`;
}
