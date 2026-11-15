/** Planning math only. Illustrative daily amounts are not surveyed prices. */

export const STYLE_DEFAULTS = {
  budget: { hotelPerRoom: 2500, foodPerPerson: 800, localPerPerson: 400 },
  mid: { hotelPerRoom: 6000, foodPerPerson: 1800, localPerPerson: 800 },
  premium: { hotelPerRoom: 14000, foodPerPerson: 4000, localPerPerson: 2000 },
} as const;

export type TravelStyle = keyof typeof STYLE_DEFAULTS;

/** Official currency for a country code when we know it. A missing ECB rate still blocks conversion. */
export const COUNTRY_CURRENCY: Record<string, string> = {
  IN: 'INR', US: 'USD', GB: 'GBP', SG: 'SGD', TH: 'THB', MY: 'MYR',
  FR: 'EUR', DE: 'EUR', NL: 'EUR', IT: 'EUR', CH: 'CHF', CA: 'CAD',
  AU: 'AUD', JP: 'JPY', KR: 'KRW', HK: 'HKD', TR: 'TRY', ID: 'IDR',
  AE: 'AED', QA: 'QAR', BH: 'BHD', OM: 'OMR', MV: 'MVR', LK: 'LKR', NP: 'NPR', VN: 'VND',
};

export function nightsBetween(depart: string, ret: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(depart) || !/^\d{4}-\d{2}-\d{2}$/.test(ret) || ret <= depart) return null;
  const start = Date.parse(`${depart}T00:00:00Z`);
  const end = Date.parse(`${ret}T00:00:00Z`);
  const nights = Math.round((end - start) / 86_400_000);
  return nights > 0 && nights <= 60 ? nights : null;
}

export function roomsFor(travellers: number): number {
  const people = Math.min(9, Math.max(1, Math.floor(travellers)));
  return Math.ceil(people / 2);
}

export function budgetInInr(input: {
  farePerAdult: number;
  travellers: number;
  nights: number;
  hotelPerRoom: number;
  foodPerPerson: number;
  localPerPerson: number;
  rooms: number;
}): number | null {
  const fields = [input.farePerAdult, input.hotelPerRoom, input.foodPerPerson, input.localPerPerson];
  if (fields.some((value) => !Number.isFinite(value) || value < 0)) return null;
  if (!Number.isFinite(input.travellers) || input.travellers < 1 || input.travellers > 9) return null;
  if (!Number.isFinite(input.nights) || input.nights < 1 || input.nights > 60) return null;
  if (!Number.isFinite(input.rooms) || input.rooms < 1 || input.rooms > 9) return null;
  const flights = input.farePerAdult * input.travellers;
  const stay = input.hotelPerRoom * input.nights * input.rooms;
  const food = input.foodPerPerson * input.travellers * input.nights;
  const local = input.localPerPerson * input.travellers * input.nights;
  return flights + stay + food + local;
}

export function toCurrency(inr: number, code: string, ratesPerInr: Record<string, number>): number | null {
  if (code === 'INR') return inr;
  const perInr = ratesPerInr[code];
  if (typeof perInr !== 'number' || perInr <= 0) return null;
  return inr * perInr;
}
