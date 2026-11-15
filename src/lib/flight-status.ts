/**
 * Official status links checked on 11 November 2026.
 * A query is included only when that airline's page or script was seen to read it.
 * This module does not call a network. `live` stays null for a later paid feed.
 */
export type StatusAirline = {
  code: string;
  name: string;
  page: string;
  /** Query key that fills the flight-number field. Date is never added unless fillsDate is true. */
  flightQuery: string | null;
  fillsFlight: boolean;
  fillsDate: boolean;
  /** Inclusive day offsets from the chosen "today", when the airline states a window. */
  dateMin: number | null;
  dateMax: number | null;
};

export const STATUS_AIRLINES: readonly StatusAirline[] = [
  {
    code: 'AI',
    name: 'Air India',
    page: 'https://www.airindia.com/in/en/manage/flight-status.html',
    flightQuery: null,
    fillsFlight: false,
    fillsDate: false,
    dateMin: -2,
    dateMax: 2,
  },
  {
    code: '6E',
    name: 'IndiGo',
    page: 'https://www.goindigo.in/check-flight-status.html',
    flightQuery: null,
    fillsFlight: false,
    fillsDate: false,
    dateMin: null,
    dateMax: null,
  },
  {
    code: 'IX',
    name: 'Air India Express',
    page: 'https://www.airindiaexpress.com/flight-status',
    flightQuery: 'flightCode',
    fillsFlight: true,
    fillsDate: false,
    dateMin: null,
    dateMax: null,
  },
  {
    code: 'QP',
    name: 'Akasa Air',
    page: 'https://www.akasaair.com/flight-status',
    flightQuery: null,
    fillsFlight: false,
    fillsDate: false,
    dateMin: null,
    dateMax: null,
  },
  {
    code: 'SG',
    name: 'SpiceJet',
    page: 'https://www.spicejet.com/FlightStatus.aspx',
    flightQuery: 'flightNo',
    fillsFlight: true,
    fillsDate: false,
    dateMin: -1,
    dateMax: 1,
  },
  {
    code: 'AK',
    name: 'AirAsia',
    page: 'https://www.airasia.com/flightstatus/en/gb',
    flightQuery: null,
    fillsFlight: false,
    fillsDate: false,
    dateMin: null,
    dateMax: null,
  },
];

export type StatusLink = {
  code: string;
  name: string;
  digits: string;
  flight: string;
  date: string;
  href: string;
  fillsFlight: boolean;
  fillsDate: boolean;
};

export type StatusPlan = {
  link: StatusLink;
  live: null;
};

export type StatusFailure = { ok: false; message: string };
export type StatusSuccess = { ok: true; plan: StatusPlan };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function shiftIso(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function localIso(date = new Date()): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function airlineByCode(code: string): StatusAirline | undefined {
  return STATUS_AIRLINES.find((airline) => airline.code === code.toUpperCase());
}

export function supportedAirlineList(): string {
  return STATUS_AIRLINES.map((airline) => `${airline.name} (${airline.code})`).join(', ');
}

function invalid(message: string): StatusFailure {
  return { ok: false, message };
}

export function buildStatusSearch(input: {
  airline?: string;
  flight: string;
  date: string;
  today: string;
}): StatusSuccess | StatusFailure {
  const compact = input.flight.trim().toUpperCase().replace(/[\s-]+/g, '');
  const full = /^([A-Z0-9]{2})(\d{1,4})$/.exec(compact);
  const digitsOnly = /^(\d{1,4})$/.exec(compact);
  const known = full ? airlineByCode(full[1]) : undefined;
  let code = (input.airline || '').trim().toUpperCase();
  let digits = '';
  if (known && full) {
    code = known.code;
    digits = full[2];
  } else if (digitsOnly) {
    digits = digitsOnly[1];
  } else if (full) {
    return invalid(`${full[1]} is not one of the airlines this page can open. Supported: ${supportedAirlineList()}. No status request was sent.`);
  } else {
    return invalid('Enter 1 to 4 digits, or the full number such as 6E2341.');
  }
  if (!code) return invalid('Choose an airline, or include its code, such as 6E2341.');
  const airline = airlineByCode(code);
  if (!airline) {
    return invalid(`${code} is not one of the airlines this page can open. Supported: ${supportedAirlineList()}. No status request was sent.`);
  }
  if (!ISO.test(input.date)) return invalid('Choose a date.');
  if (airline.dateMin !== null && airline.dateMax !== null) {
    const min = shiftIso(input.today, airline.dateMin);
    const max = shiftIso(input.today, airline.dateMax);
    if (input.date < min || input.date > max) {
      return invalid(`${airline.name} shows status from ${min} to ${max}. Choose a date in that range.`);
    }
  }
  const href = airline.flightQuery
    ? `${airline.page}?${airline.flightQuery}=${encodeURIComponent(digits)}`
    : airline.page;
  const link: StatusLink = {
    code: airline.code,
    name: airline.name,
    digits,
    flight: `${airline.code}${digits}`,
    date: input.date,
    href,
    fillsFlight: airline.fillsFlight,
    fillsDate: airline.fillsDate,
  };
  return { ok: true, plan: { link, live: null } };
}
