export type WeekendIdea = {
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  why: string;
  visaSlug?: string;
};

/** Short breaks that can be flown. No price and no “cheapest” claim. */
export const weekendIdeas: WeekendIdea[] = [
  { from: 'Delhi', fromCode: 'DEL', to: 'Goa', toCode: 'GOI', why: 'A beach weekend by air. The link uses GOI, not the other Goa airport.' },
  { from: 'Delhi', fromCode: 'DEL', to: 'Jaipur', toCode: 'JAI', why: 'A short flight. This is a flight search, not a train or a road time.' },
  { from: 'Delhi', fromCode: 'DEL', to: 'Dubai', toCode: 'DXB', why: 'A long weekend abroad. Read the UAE visa note before a non-refundable ticket.', visaSlug: 'united-arab-emirates' },
  { from: 'Mumbai', fromCode: 'BOM', to: 'Goa', toCode: 'GOI', why: 'A common long weekend from Mumbai. GOI and GOX are different airports.' },
  { from: 'Mumbai', fromCode: 'BOM', to: 'Kochi', toCode: 'COK', why: 'A south India weekend without leaving the country.' },
  { from: 'Mumbai', fromCode: 'BOM', to: 'Dubai', toCode: 'DXB', why: 'A Gulf weekend. The visa page is separate from the flight search.', visaSlug: 'united-arab-emirates' },
  { from: 'Bengaluru', fromCode: 'BLR', to: 'Goa', toCode: 'GOI', why: 'A short domestic hop. The search does not assume a Friday is cheaper.' },
  { from: 'Bengaluru', fromCode: 'BLR', to: 'Kochi', toCode: 'COK', why: 'A weekend on the Kerala coast, as a flight search only.' },
  { from: 'Bengaluru', fromCode: 'BLR', to: 'Singapore', toCode: 'SIN', why: 'A longer weekend. Check the Singapore visa note for an Indian passport.', visaSlug: 'singapore' },
  { from: 'Chennai', fromCode: 'MAA', to: 'Colombo', toCode: 'CMB', why: 'A short international hop. Confirm entry rules before you pay.', visaSlug: 'sri-lanka' },
  { from: 'Chennai', fromCode: 'MAA', to: 'Singapore', toCode: 'SIN', why: 'A weekend city break. The flight search is not a hotel booking.', visaSlug: 'singapore' },
  { from: 'Chennai', fromCode: 'MAA', to: 'Hyderabad', toCode: 'HYD', why: 'A domestic weekend when you want a different city, not a beach.' },
  { from: 'Kolkata', fromCode: 'CCU', to: 'Bangkok', toCode: 'BKK', why: 'A weekend abroad. Read the Thailand note. Suvarnabhumi and Don Mueang are different airports.', visaSlug: 'thailand' },
  { from: 'Kolkata', fromCode: 'CCU', to: 'Delhi', toCode: 'DEL', why: 'A city weekend by air when the dates are fixed.' },
  { from: 'Kolkata', fromCode: 'CCU', to: 'Varanasi', toCode: 'VNS', why: 'A short trip. The link is a flight search for those two codes.' },
  { from: 'Hyderabad', fromCode: 'HYD', to: 'Goa', toCode: 'GOI', why: 'A beach weekend. Confirm GOI against the airport on the ticket.' },
  { from: 'Hyderabad', fromCode: 'HYD', to: 'Dubai', toCode: 'DXB', why: 'A Gulf weekend. Visa rules are on the UAE page, not in this list.', visaSlug: 'united-arab-emirates' },
  { from: 'Hyderabad', fromCode: 'HYD', to: 'Bengaluru', toCode: 'BLR', why: 'A domestic weekend with a simple return.' },
  { from: 'Kochi', fromCode: 'COK', to: 'Dubai', toCode: 'DXB', why: 'A Gulf weekend from Kochi. Check the visa before you hold a hotel.', visaSlug: 'united-arab-emirates' },
  { from: 'Kochi', fromCode: 'COK', to: 'Malé', toCode: 'MLE', why: 'A short island hop. Resort transfers are not part of this flight link.', visaSlug: 'maldives' },
  { from: 'Kochi', fromCode: 'COK', to: 'Bengaluru', toCode: 'BLR', why: 'A city weekend when you do not want to leave India.' },
  { from: 'Ahmedabad', fromCode: 'AMD', to: 'Mumbai', toCode: 'BOM', why: 'A weekend in Mumbai by air.' },
  { from: 'Ahmedabad', fromCode: 'AMD', to: 'Delhi', toCode: 'DEL', why: 'A city weekend. The link does not prefer a morning or an evening flight.' },
  { from: 'Ahmedabad', fromCode: 'AMD', to: 'Dubai', toCode: 'DXB', why: 'A long weekend abroad. Read the UAE visa page first.', visaSlug: 'united-arab-emirates' },
  { from: 'Pune', fromCode: 'PNQ', to: 'Goa', toCode: 'GOI', why: 'A beach weekend from Pune. Do not switch the origin to Mumbai unless that is your airport.' },
  { from: 'Pune', fromCode: 'PNQ', to: 'Delhi', toCode: 'DEL', why: 'A city weekend. The search starts at PNQ.' },
  { from: 'Pune', fromCode: 'PNQ', to: 'Bengaluru', toCode: 'BLR', why: 'A domestic weekend between the two cities.' },
  { from: 'Goa', fromCode: 'GOI', to: 'Delhi', toCode: 'DEL', why: 'A weekend back north. This origin is GOI.' },
  { from: 'Goa', fromCode: 'GOI', to: 'Mumbai', toCode: 'BOM', why: 'A short return to Mumbai from GOI.' },
  { from: 'Goa', fromCode: 'GOI', to: 'Bengaluru', toCode: 'BLR', why: 'A weekend in Bengaluru. GOX is not substituted here.' },
];
