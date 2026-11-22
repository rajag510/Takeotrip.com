import {
  type TravelDestination,
  type TravelBooking,
  type PromoCode,
  type CurrencyCode,
  type PassportCountry,
  SEED_DESTINATIONS,
  SEED_BOOKINGS,
  SEED_PROMO_CODES,
} from '../data/travelData';

export interface TravelAlert {
  id: string;
  message: string;
  destinationId?: string;
  destinationName?: string;
  discountPercentage?: number;
  timestamp: string;
}

export const CURRENCY_RATES: Record<string, { symbol: string; rate: number; name: string }> = {
  INR: { symbol: '₹', rate: 86.5, name: 'Indian Rupee' },
  USD: { symbol: '$', rate: 1.0, name: 'US Dollar' },
  EUR: { symbol: '€', rate: 0.92, name: 'Euro' },
  GBP: { symbol: '£', rate: 0.79, name: 'British Pound' },
  AED: { symbol: 'AED ', rate: 3.67, name: 'UAE Dirham' },
  SGD: { symbol: 'S$', rate: 1.34, name: 'Singapore Dollar' },
  THB: { symbol: '฿', rate: 34.5, name: 'Thai Baht' },
  MYR: { symbol: 'RM ', rate: 4.45, name: 'Malaysian Ringgit' },
  IDR: { symbol: 'Rp ', rate: 15900, name: 'Indonesian Rupiah' },
  JPY: { symbol: '¥', rate: 154.2, name: 'Japanese Yen' },
  AUD: { symbol: 'A$', rate: 1.55, name: 'Australian Dollar' },
  CAD: { symbol: 'CA$', rate: 1.41, name: 'Canadian Dollar' },
  CHF: { symbol: 'CHF ', rate: 0.88, name: 'Swiss Franc' },
  SAR: { symbol: 'SAR ', rate: 3.75, name: 'Saudi Riyal' },
  QAR: { symbol: 'QAR ', rate: 3.64, name: 'Qatari Riyal' },
  KWD: { symbol: 'KD ', rate: 0.31, name: 'Kuwaiti Dinar' },
  OMR: { symbol: 'OMR ', rate: 0.38, name: 'Omani Rial' },
  BHD: { symbol: 'BD ', rate: 0.38, name: 'Bahraini Dinar' },
  NZD: { symbol: 'NZ$', rate: 1.72, name: 'New Zealand Dollar' },
  ZAR: { symbol: 'R ', rate: 18.2, name: 'South African Rand' },
  TRY: { symbol: '₺', rate: 34.8, name: 'Turkish Lira' },
  VND: { symbol: '₫', rate: 25400, name: 'Vietnamese Dong' },
  PHP: { symbol: '₱', rate: 58.8, name: 'Philippine Peso' },
  KRW: { symbol: '₩', rate: 1395, name: 'South Korean Won' },
  CNY: { symbol: '¥', rate: 7.24, name: 'Chinese Yuan' },
  HKD: { symbol: 'HK$', rate: 7.78, name: 'Hong Kong Dollar' },
  LKR: { symbol: 'Rs ', rate: 290, name: 'Sri Lankan Rupee' },
  NPR: { symbol: 'Rs ', rate: 138, name: 'Nepalese Rupee' },
  MVR: { symbol: 'Rf ', rate: 15.4, name: 'Maldivian Rufiyaa' },
  BRL: { symbol: 'R$', rate: 5.75, name: 'Brazilian Real' },
  MXN: { symbol: 'Mex$', rate: 20.4, name: 'Mexican Peso' },
  EGP: { symbol: 'E£', rate: 49.3, name: 'Egyptian Pound' },
  RUB: { symbol: '₽', rate: 100.2, name: 'Russian Ruble' },
  SEK: { symbol: 'kr ', rate: 10.9, name: 'Swedish Krona' },
  NOK: { symbol: 'kr ', rate: 11.0, name: 'Norwegian Krone' },
  DKK: { symbol: 'kr ', rate: 6.88, name: 'Danish Krone' },
  PLN: { symbol: 'zł ', rate: 4.05, name: 'Polish Zloty' },
  HUF: { symbol: 'Ft ', rate: 380, name: 'Hungarian Forint' },
  CZK: { symbol: 'Kč ', rate: 23.8, name: 'Czech Koruna' },
  ILS: { symbol: '₪', rate: 3.70, name: 'Israeli Shekel' },
};

export function detectUserRegion(): { passport: PassportCountry; currency: CurrencyCode } {
  if (typeof window === 'undefined') {
    return { passport: 'IN', currency: 'INR' };
  }
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').toLowerCase();

    // India / Indian Subcontinent
    if (tz.includes('calcutta') || tz.includes('kolkata') || tz.includes('india') || tz.includes('delhi')) {
      return { passport: 'IN', currency: 'INR' };
    }

    // UAE / Middle East
    if (tz.includes('dubai') || tz.includes('abu_dhabi')) {
      return { passport: 'AE', currency: 'AED' };
    }
    if (tz.includes('riyadh')) {
      return { passport: 'SA', currency: 'SAR' };
    }
    if (tz.includes('qatar')) {
      return { passport: 'QA', currency: 'QAR' };
    }

    // Singapore & Southeast Asia
    if (tz.includes('singapore')) {
      return { passport: 'SG', currency: 'SGD' };
    }
    if (tz.includes('bangkok')) {
      return { passport: 'TH', currency: 'THB' };
    }
    if (tz.includes('kuala_lumpur')) {
      return { passport: 'MY', currency: 'MYR' };
    }
    if (tz.includes('jakarta') || tz.includes('makassar')) {
      return { passport: 'ID', currency: 'IDR' };
    }
    if (tz.includes('manila')) {
      return { passport: 'PH', currency: 'PHP' };
    }
    if (tz.includes('saigon') || tz.includes('ho_chi_minh') || tz.includes('hanoi')) {
      return { passport: 'VN', currency: 'VND' };
    }

    // East Asia
    if (tz.includes('tokyo') || tz.includes('osaka')) {
      return { passport: 'JP', currency: 'JPY' };
    }
    if (tz.includes('seoul')) {
      return { passport: 'KR', currency: 'KRW' };
    }
    if (tz.includes('hong_kong')) {
      return { passport: 'HK', currency: 'HKD' };
    }

    // Oceania
    if (tz.includes('sydney') || tz.includes('melbourne') || tz.includes('brisbane') || tz.includes('perth')) {
      return { passport: 'AU', currency: 'AUD' };
    }
    if (tz.includes('auckland')) {
      return { passport: 'NZ', currency: 'NZD' };
    }

    // United Kingdom
    if (tz.includes('london') || tz.includes('belfast') || tz.includes('gibraltar')) {
      return { passport: 'GB', currency: 'GBP' };
    }

    // Canada
    if (tz.includes('toronto') || tz.includes('vancouver') || tz.includes('montreal') || tz.includes('edmonton')) {
      return { passport: 'CA', currency: 'CAD' };
    }

    // European Union timezones
    const euCities = [
      'paris', 'berlin', 'rome', 'madrid', 'amsterdam', 'brussels', 'vienna',
      'dublin', 'lisbon', 'athens', 'helsinki', 'warsaw', 'prague', 'stockholm',
      'copenhagen', 'budapest', 'bucharest', 'sofia', 'zagreb', 'bratislava',
      'ljubljana', 'tallinn', 'riga', 'vilnius', 'luxembourg', 'malta', 'nicosia', 'zurich', 'oslo'
    ];
    if (euCities.some((c) => tz.includes(c)) || tz.startsWith('europe/')) {
      return { passport: 'DE', currency: 'EUR' };
    }

    // United States & Americas
    const usCities = [
      'new_york', 'chicago', 'denver', 'los_angeles', 'anchorage', 'honolulu',
      'phoenix', 'detroit', 'indianapolis', 'boise', 'juneau'
    ];
    if (usCities.some((c) => tz.includes(c)) || tz.startsWith('us/') || tz.startsWith('america/')) {
      return { passport: 'US', currency: 'USD' };
    }

    // Secondary check: browser navigator languages
    const langs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
      .map((l) => l.toLowerCase());

    for (const lang of langs) {
      if (lang.endsWith('-in') || lang.startsWith('hi') || lang.startsWith('ta') || lang.startsWith('te') || lang.startsWith('mr') || lang.startsWith('bn') || lang.startsWith('gu')) {
        return { passport: 'IN', currency: 'INR' };
      }
      if (lang.endsWith('-ae') || lang.startsWith('ar')) {
        return { passport: 'AE', currency: 'AED' };
      }
      if (lang.endsWith('-sg')) {
        return { passport: 'SG', currency: 'SGD' };
      }
      if (lang.endsWith('-gb')) {
        return { passport: 'GB', currency: 'GBP' };
      }
      if (lang.endsWith('-jp') || lang.startsWith('ja')) {
        return { passport: 'JP', currency: 'JPY' };
      }
      if (lang.endsWith('-ca')) {
        return { passport: 'CA', currency: 'CAD' };
      }
      if (lang.endsWith('-au')) {
        return { passport: 'AU', currency: 'AUD' };
      }
      if (lang.endsWith('-us')) {
        return { passport: 'US', currency: 'USD' };
      }
      const euTags = ['de', 'fr', 'it', 'es', 'nl', 'pl', 'pt', 'sv', 'el', 'cs', 'da', 'fi', 'hu', 'ro'];
      if (euTags.some((tag) => lang.startsWith(tag))) {
        return { passport: 'DE', currency: 'EUR' };
      }
    }
  } catch (err) {
    console.warn('[takeotrip] error detecting user region:', err);
  }

  // Primary market default: India (INR)
  return { passport: 'IN', currency: 'INR' };
}

const STORAGE_KEYS = {
  CURRENCY: 'tot_currency',
  PASSPORT: 'tot_passport',
  MANUAL_OVERRIDE: 'tot_user_manual_geo',
  DESTINATIONS: 'tot_destinations',
  BOOKINGS: 'tot_bookings',
  PROMOS: 'tot_promos',
  ALERTS: 'tot_alerts',
  ADMIN_SESSION: 'tot_admin_session',
};

class TravelStore {
  private listeners: Set<() => void> = new Set();

  private isClient(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    if (this.isClient()) {
      window.dispatchEvent(new CustomEvent('tot:store-update'));
    }
    this.listeners.forEach((fn) => {
      try { fn(); } catch (e) { console.error(e); }
    });
  }

  // --- Currency & Passport ---
  public getCurrency(): CurrencyCode {
    if (!this.isClient()) return 'INR';
    const isManual = localStorage.getItem(STORAGE_KEYS.MANUAL_OVERRIDE);
    const c = localStorage.getItem(STORAGE_KEYS.CURRENCY) as CurrencyCode;
    if (isManual && c && CURRENCY_RATES[c]) {
      return c;
    }
    const detected = detectUserRegion();
    return detected.currency;
  }

  public setCurrency(currency: CurrencyCode): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.CURRENCY, currency);
    localStorage.setItem(STORAGE_KEYS.MANUAL_OVERRIDE, 'true');
    this.notify();
  }

  public getPassport(): PassportCountry {
    if (!this.isClient()) return 'IN';
    const isManual = localStorage.getItem(STORAGE_KEYS.MANUAL_OVERRIDE);
    const p = localStorage.getItem(STORAGE_KEYS.PASSPORT) as PassportCountry;
    if (isManual && p) {
      return p;
    }
    const detected = detectUserRegion();
    return detected.passport;
  }

  public setPassport(passport: PassportCountry): void {
    if (!this.isClient()) return;
    localStorage.setItem(STORAGE_KEYS.PASSPORT, passport);
    localStorage.setItem(STORAGE_KEYS.MANUAL_OVERRIDE, 'true');
    this.notify();
  }

  public setUserPassport(passport: PassportCountry): void {
    this.setPassport(passport);
  }

  public getState() {
    return {
      activeCurrency: this.getCurrency(),
      userPassport: this.getPassport(),
      destinations: this.getDestinations(),
      bookings: this.getBookings(),
      promoCodes: this.getPromoCodes(),
      alerts: this.getActiveAlerts(),
      isAdmin: this.isAdminLoggedIn(),
    };
  }

  public formatPrice(amountUSD: number, currencyOverride?: CurrencyCode): string {
    const currency = currencyOverride || this.getCurrency();
    const info = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;
    const converted = Math.round(amountUSD * info.rate);
    const formatted = new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US').format(converted);
    return `${info.symbol}${formatted}`;
  }

  // --- Destinations CRUD ---
  public getDestinations(): TravelDestination[] {
    if (!this.isClient()) return SEED_DESTINATIONS;
    const raw = localStorage.getItem(STORAGE_KEYS.DESTINATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(SEED_DESTINATIONS));
      return SEED_DESTINATIONS;
    }
    try {
      const parsed = JSON.parse(raw) as TravelDestination[];
      return parsed.length ? parsed : SEED_DESTINATIONS;
    } catch {
      return SEED_DESTINATIONS;
    }
  }

  public saveDestination(destination: TravelDestination): void {
    if (!this.isClient()) return;
    const list = this.getDestinations();
    const index = list.findIndex((d) => d.id === destination.id);
    if (index >= 0) {
      list[index] = destination;
    } else {
      list.unshift(destination);
    }
    localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(list));
    this.notify();
  }

  public deleteDestination(id: string): void {
    if (!this.isClient()) return;
    const list = this.getDestinations().filter((d) => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(list));
    this.notify();
  }

  public triggerFlashPriceDrop(destinationId: string): void {
    if (!this.isClient()) return;
    const list = this.getDestinations();
    const dest = list.find((d) => d.id === destinationId);
    if (!dest) return;

    // Apply 15% discount
    dest.basePriceUSD = Math.round(dest.basePriceUSD * 0.85);
    localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(list));

    // Add high-priority alert
    const alert: TravelAlert = {
      id: `flash-${Date.now()}`,
      message: `⚡ FLASH SALE: 15% price drop on ${dest.name}, ${dest.country}! Available for next 24 hours.`,
      destinationId: dest.id,
      destinationName: dest.name,
      discountPercentage: 15,
      timestamp: new Date().toISOString(),
    };
    const alerts = this.getActiveAlerts();
    alerts.unshift(alert);
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));

    this.notify();
  }

  // --- Bookings & Ledger ---
  public getBookings(): TravelBooking[] {
    if (!this.isClient()) return SEED_BOOKINGS;
    const raw = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(SEED_BOOKINGS));
      return SEED_BOOKINGS;
    }
    try {
      const parsed = JSON.parse(raw) as TravelBooking[];
      return parsed.length ? parsed : SEED_BOOKINGS;
    } catch {
      return SEED_BOOKINGS;
    }
  }

  public addBooking(booking: TravelBooking): void {
    if (!this.isClient()) return;
    const list = this.getBookings();
    list.unshift(booking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(list));
    this.notify();
  }

  public updateBookingStatus(id: string, status: TravelBooking['status']): void {
    if (!this.isClient()) return;
    const list = this.getBookings();
    const target = list.find((b) => b.id === id);
    if (target) {
      target.status = status;
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(list));
      this.notify();
    }
  }

  // --- Promos ---
  public getPromoCodes(): PromoCode[] {
    if (!this.isClient()) return SEED_PROMO_CODES;
    const raw = localStorage.getItem(STORAGE_KEYS.PROMOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(SEED_PROMO_CODES));
      return SEED_PROMO_CODES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return SEED_PROMO_CODES;
    }
  }

  public addPromoCode(promo: PromoCode): void {
    if (!this.isClient()) return;
    const list = this.getPromoCodes();
    list.unshift(promo);
    localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(list));
    this.notify();
  }

  public togglePromoCode(code: string): void {
    if (!this.isClient()) return;
    const list = this.getPromoCodes();
    const target = list.find((p) => p.code.toUpperCase() === code.toUpperCase());
    if (target) {
      target.active = !target.active;
      localStorage.setItem(STORAGE_KEYS.PROMOS, JSON.stringify(list));
      this.notify();
    }
  }

  public validatePromo(code: string): PromoCode | null {
    const list = this.getPromoCodes();
    return list.find((p) => p.active && p.code.toUpperCase() === code.trim().toUpperCase()) || null;
  }

  // --- Alerts ---
  public getActiveAlerts(): TravelAlert[] {
    if (!this.isClient()) return [];
    const raw = localStorage.getItem(STORAGE_KEYS.ALERTS);
    if (!raw) {
      const defaultAlerts: TravelAlert[] = [
        {
          id: 'welcome-2026',
          message: '🌟 Welcome to Takeotrip 2026! Use promo code FLY20 for 20% off all international expeditions.',
          timestamp: new Date().toISOString(),
        },
      ];
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(defaultAlerts));
      return defaultAlerts;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  public dismissAlert(id: string): void {
    if (!this.isClient()) return;
    const alerts = this.getActiveAlerts().filter((a) => a.id !== id);
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
    this.notify();
  }

  // --- Admin Authentication ---
  public isAdminLoggedIn(): boolean {
    if (!this.isClient()) return false;
    const token = sessionStorage.getItem(STORAGE_KEYS.ADMIN_SESSION) || localStorage.getItem(STORAGE_KEYS.ADMIN_SESSION);
    return token === 'tot_admin_verified_2026';
  }

  public loginAdmin(user: string, pass: string): boolean {
    if (!this.isClient()) return false;
    // Default administrative credentials
    if (user.trim().toLowerCase() === 'admin' && pass.trim() === 'takeotrip2026!') {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'tot_admin_verified_2026');
      localStorage.setItem(STORAGE_KEYS.ADMIN_SESSION, 'tot_admin_verified_2026');
      this.notify();
      return true;
    }
    return false;
  }

  public logoutAdmin(): void {
    if (!this.isClient()) return;
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    localStorage.removeItem(STORAGE_KEYS.ADMIN_SESSION);
    this.notify();
  }
}

export const travelStore = new TravelStore();

export {
  DESTINATIONS,
  SEED_DESTINATIONS,
  SEED_BOOKINGS,
  SEED_PROMO_CODES,
  type TravelDestination,
  type TravelBooking,
  type PromoCode,
  type CurrencyCode,
  type PassportCountry,
} from '../data/travelData';

export function formatCurrencyPrice(usdAmount: number, targetCurrency: CurrencyCode = 'USD'): string {
  const conf = CURRENCY_RATES[targetCurrency] || CURRENCY_RATES.USD;
  const converted = Math.round(usdAmount * conf.rate);
  const locale = targetCurrency === 'INR' ? 'en-IN' : 'en-US';
  return `${conf.symbol}${converted.toLocaleString(locale)}`;
}

export function getDestinationById(id: string): TravelDestination | undefined {
  const all = travelStore.getState().destinations;
  return all.find((d) => d.id === id || d.name.toLowerCase() === id.toLowerCase() || d.id.includes(id));
}

