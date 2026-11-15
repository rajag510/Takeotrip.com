import { airlineLogo } from './airlines.js';
import { brand, logoBox } from '../data/brand.js';
import { clock, esc, formatDay, formatDuration, formatMoney, stopsLabel } from './format.js';
import { placeLabel } from './places.js';
import type { FlightOffer, SearchResponse } from './types.js';

function logo(height: number): string {
  const box = logoBox(height);
  const file = brand.colorLogo;
  return `<picture class="card-brand">
    <source type="image/avif" srcset="${file.avif}" />
    <source type="image/webp" srcset="${file.webp}" />
    <img src="${file.png}" alt="Takeotrip.com" width="${box.width}" height="${box.height}" />
  </picture>`;
}

export function renderOffer(offer: FlightOffer, adults: number, source: SearchResponse['source']): string {
  const departClock = clock(offer.departureAt);
  const duration = formatDuration(offer.durationTo);
  const logoUrl = airlineLogo(offer.airline);
  const badge = source === 'sample' ? 'Sample' : 'Cached fare';
  const total = adults > 1
    ? `<span class="price-note">About ${esc(formatMoney(offer.price * adults, offer.currency))} for ${adults} adults, using the one-adult cached fare. The checkout total can differ.</span>`
    : '<span class="price-note">Per adult. The airline total can differ.</span>';
  const airlineImg = logoUrl
    ? `<img class="airline-logo" src="${esc(logoUrl)}" alt="${esc(offer.airlineName || offer.airline || 'Airline')} logo" width="40" height="40" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-code="${esc(offer.airline)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'airline-fallback',textContent:this.dataset.code||''}))" />`
    : `<span class="airline-fallback">${esc(offer.airline || '—')}</span>`;
  return `<article class="flight-card">
    <div class="flight-top">
      <span class="badge ${source}">${badge}</span>
      ${logo(14)}
    </div>
    <div class="flight-airline">${airlineImg}<div><strong>${esc(offer.airlineName)}</strong><span>${esc(offer.flightNumber || 'Flight number not listed')}</span></div></div>
    <p class="flight-date">${esc(formatDay(offer.departureAt) || 'Date confirmed on booking')}</p>
    <div class="flight-leg">
      <div><time>${esc(departClock || '—')}</time><span>${esc(placeLabel(offer.origin))} · ${esc(offer.origin)}</span></div>
      <div class="flight-mid">${esc(duration || 'Duration not listed')}<span>${esc(stopsLabel(offer.transfers))}</span></div>
      <div><time>${esc(offer.destination)}</time><span>${esc(placeLabel(offer.destination))}</span></div>
    </div>
    ${offer.returnAt ? `<p class="flight-return">Return ${esc(formatDay(offer.returnAt))}${typeof offer.returnTransfers === 'number' ? ` · ${esc(stopsLabel(offer.returnTransfers))}` : ''}</p>` : ''}
    <div class="flight-buy">
      <p class="price"><strong>${esc(formatMoney(offer.price, offer.currency))}</strong>${total}</p>
      <a class="btn btn-blue" href="${esc(offer.bookUrl)}" target="_blank" rel="sponsored noopener noreferrer">Book</a>
    </div>
    <p class="affiliate-note"><a href="/disclosure">Affiliate link</a>. Booking finishes on Aviasales.</p>
  </article>`;
}

export function renderFareRegion(response: SearchResponse): string {
  const cards = response.results.length
    ? response.results.map((offer) => renderOffer(offer, response.queried.adults, response.source)).join('')
    : '<p class="empty">No cached fares came back for those dates. Try another day.</p>';
  const alert = response.message ? `<p class="alert" role="alert">${esc(response.message)}</p>` : '';
  return `${alert}<p class="disclaimer ${response.source}">${esc(response.disclaimer)}</p><div class="fare-grid">${cards}</div>`;
}
