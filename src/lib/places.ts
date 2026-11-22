export type Place = {
  code: string;
  city: string;
  name: string;
  country: string;
  countryCode: string;
  type: 'city' | 'airport';
};

function place(
  code: string,
  city: string,
  country: string,
  countryCode: string,
  name = city,
  type: Place['type'] = 'city',
): Place {
  return { code, city, name, country, countryCode, type };
}

export const PLACES: Place[] = [
  place('DEL', 'Delhi', 'India', 'IN'),
  place('BOM', 'Mumbai', 'India', 'IN'),
  place('BLR', 'Bengaluru', 'India', 'IN'),
  place('HYD', 'Hyderabad', 'India', 'IN'),
  place('MAA', 'Chennai', 'India', 'IN'),
  place('CCU', 'Kolkata', 'India', 'IN'),
  place('GOI', 'Goa', 'India', 'IN', 'Goa Dabolim', 'airport'),
  place('GOX', 'Goa', 'India', 'IN', 'Manohar International', 'airport'),
  place('COK', 'Kochi', 'India', 'IN'),
  place('AMD', 'Ahmedabad', 'India', 'IN'),
  place('PNQ', 'Pune', 'India', 'IN'),
  place('JAI', 'Jaipur', 'India', 'IN'),
  place('LKO', 'Lucknow', 'India', 'IN'),
  place('IXC', 'Chandigarh', 'India', 'IN'),
  place('ATQ', 'Amritsar', 'India', 'IN'),
  place('IDR', 'Indore', 'India', 'IN'),
  place('BBI', 'Bhubaneswar', 'India', 'IN'),
  place('TRV', 'Thiruvananthapuram', 'India', 'IN'),
  place('GAU', 'Guwahati', 'India', 'IN'),
  place('SXR', 'Srinagar', 'India', 'IN'),
  place('VNS', 'Varanasi', 'India', 'IN'),
  place('PAT', 'Patna', 'India', 'IN'),
  place('CJB', 'Coimbatore', 'India', 'IN'),
  place('IXL', 'Leh', 'India', 'IN'),
  place('UDR', 'Udaipur', 'India', 'IN'),
  place('STV', 'Surat', 'India', 'IN'),
  place('NAG', 'Nagpur', 'India', 'IN'),
  place('DXB', 'Dubai', 'United Arab Emirates', 'AE'),
  place('AUH', 'Abu Dhabi', 'United Arab Emirates', 'AE'),
  place('SHJ', 'Sharjah', 'United Arab Emirates', 'AE'),
  place('DOH', 'Doha', 'Qatar', 'QA'),
  place('BAH', 'Bahrain', 'Bahrain', 'BH'),
  place('MCT', 'Muscat', 'Oman', 'OM'),
  place('LON', 'London', 'United Kingdom', 'GB'),
  place('LHR', 'London', 'United Kingdom', 'GB', 'Heathrow', 'airport'),
  place('NYC', 'New York', 'United States', 'US'),
  place('JFK', 'New York', 'United States', 'US', 'John F. Kennedy', 'airport'),
  place('EWR', 'New York', 'United States', 'US', 'Newark', 'airport'),
  place('SIN', 'Singapore', 'Singapore', 'SG'),
  place('BKK', 'Bangkok', 'Thailand', 'TH'),
  place('HKT', 'Phuket', 'Thailand', 'TH'),
  place('KUL', 'Kuala Lumpur', 'Malaysia', 'MY'),
  place('MLE', 'Malé', 'Maldives', 'MV'),
  place('CMB', 'Colombo', 'Sri Lanka', 'LK'),
  place('KTM', 'Kathmandu', 'Nepal', 'NP'),
  place('HAN', 'Hanoi', 'Vietnam', 'VN'),
  place('SGN', 'Ho Chi Minh City', 'Vietnam', 'VN'),
  place('DPS', 'Bali', 'Indonesia', 'ID'),
  place('IST', 'Istanbul', 'Turkey', 'TR'),
  place('CDG', 'Paris', 'France', 'FR'),
  place('FRA', 'Frankfurt', 'Germany', 'DE'),
  place('AMS', 'Amsterdam', 'Netherlands', 'NL'),
  place('FCO', 'Rome', 'Italy', 'IT'),
  place('ZRH', 'Zurich', 'Switzerland', 'CH'),
  place('SFO', 'San Francisco', 'United States', 'US'),
  place('LAX', 'Los Angeles', 'United States', 'US'),
  place('YYZ', 'Toronto', 'Canada', 'CA'),
  place('SYD', 'Sydney', 'Australia', 'AU'),
  place('MEL', 'Melbourne', 'Australia', 'AU'),
  place('NRT', 'Tokyo', 'Japan', 'JP', 'Narita', 'airport'),
  place('HND', 'Tokyo', 'Japan', 'JP', 'Haneda', 'airport'),
  place('ICN', 'Seoul', 'South Korea', 'KR'),
  place('HKG', 'Hong Kong', 'Hong Kong', 'HK'),
];

const INDIAN = new Set(PLACES.filter((item) => item.countryCode === 'IN').map((item) => item.code));
const SHORT = new Set(['AE', 'QA', 'BH', 'OM', 'KW', 'SA', 'TH', 'SG', 'MY', 'LK', 'NP', 'MV', 'BD', 'VN', 'ID']);

export function isIndian(code: string): boolean {
  return INDIAN.has(code);
}

export function haul(origin: string, destination: string): 'domestic' | 'short' | 'long' {
  const from = PLACES.find((item) => item.code === origin);
  const to = PLACES.find((item) => item.code === destination);
  if (from?.countryCode === 'IN' && to?.countryCode === 'IN') return 'domestic';
  if (from && to && (SHORT.has(from.countryCode) || SHORT.has(to.countryCode)) && from.countryCode !== to.countryCode) {
    if (from.countryCode === 'IN' || to.countryCode === 'IN') return 'short';
  }
  if (from?.countryCode === 'IN' && to && SHORT.has(to.countryCode)) return 'short';
  return 'long';
}

export function placeByCode(code: string): Place | undefined {
  return PLACES.find((item) => item.code === code);
}

export function placeLabel(code: string): string {
  const placeItem = placeByCode(code);
  return placeItem ? placeItem.city : code;
}

export function parsePlaceCode(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const paren = value.match(/\(([A-Za-z]{3})\)\s*$/);
  if (paren) return paren[1].toUpperCase();
  const lower = value.toLowerCase();
  const exact = PLACES.filter((item) => item.code.toLowerCase() === lower || item.city.toLowerCase() === lower || item.name.toLowerCase() === lower);
  if (exact.length === 1) return exact[0].code;
  const cityHits = exact.filter((item) => item.type === 'city');
  if (cityHits.length === 1) return cityHits[0].code;
  if (/^[A-Z]{3}$/.test(value)) return value;
  return null;
}

export function filterPlaces(term: string): Place[] {
  let q = term.trim().toLowerCase();
  const paren = q.match(/^(.*?)\s*\(([a-z]{3})\)\s*$/i);
  if (paren) {
    const code = paren[2].toUpperCase();
    const city = paren[1].trim().toLowerCase();
    const allSorted = [...PLACES].sort((a, b) => a.code.localeCompare(b.code));
    return allSorted.filter((item) =>
      item.code.toUpperCase() === code ||
      item.city.toLowerCase().includes(city) ||
      item.name.toLowerCase().includes(city)
    );
  }
  const allSorted = [...PLACES].sort((a, b) => a.code.localeCompare(b.code));
  if (!q) return allSorted;
  return allSorted.filter((item) =>
    item.code.toLowerCase().includes(q) ||
    item.city.toLowerCase().includes(q) ||
    item.name.toLowerCase().includes(q) ||
    item.country.toLowerCase().includes(q),
  );
}

export function mergePlaces(remote: Place[], local: Place[]): Place[] {
  const seen = new Set<string>();
  const out: Place[] = [];
  for (const item of [...remote, ...local]) {
    if (seen.has(item.code)) continue;
    seen.add(item.code);
    out.push(item);
  }
  return out;
}
