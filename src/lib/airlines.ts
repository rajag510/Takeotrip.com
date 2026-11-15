const AIRLINES: Record<string, string> = {
  '6E': 'IndiGo',
  AI: 'Air India',
  IX: 'Air India Express',
  SG: 'SpiceJet',
  QP: 'Akasa Air',
  UK: 'Vistara',
  EK: 'Emirates',
  FZ: 'flydubai',
  QR: 'Qatar Airways',
  SQ: 'Singapore Airlines',
  TK: 'Turkish Airlines',
  BA: 'British Airways',
  VS: 'Virgin Atlantic',
  UL: 'SriLankan Airlines',
  TG: 'Thai Airways',
  WY: 'Oman Air',
  GF: 'Gulf Air',
  EY: 'Etihad',
  LH: 'Lufthansa',
  AF: 'Air France',
  KL: 'KLM',
};

export function airlineName(code: string): string {
  const key = code.toUpperCase();
  return AIRLINES[key] || key || 'Airline not listed';
}

export function airlineLogo(code: string): string {
  if (!/^[A-Z0-9]{2}$/.test(code)) return '';
  return `https://pics.avs.io/80/80/${code}.png`;
}
