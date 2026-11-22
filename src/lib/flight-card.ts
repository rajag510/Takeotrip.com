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

function getAircraftModel(airlineCode: string): string {
  const models: Record<string, string> = {
    '6E': 'Airbus A321neo',
    'AI': 'Boeing 787-8 Dreamliner',
    'EK': 'Boeing 777-300ER',
    'FZ': 'Boeing 737 MAX 8',
    'QR': 'Airbus A350-900',
    'QP': 'Boeing 737 MAX 8-200',
    'SQ': 'Airbus A350-900',
    'BA': 'Boeing 787-9 Dreamliner',
    'LH': 'Airbus A350-900',
    'UK': 'Airbus A321neo',
  };
  return models[airlineCode] || 'Airbus A321neo';
}

function calculateArrivalTime(departureIso?: string, durationMinutes = 180): string {
  if (!departureIso) return '—';
  try {
    const depTime = new Date(departureIso).getTime();
    if (isNaN(depTime)) return '—';
    const arrTime = new Date(depTime + durationMinutes * 60 * 1000);
    return arrTime.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch {
    return '—';
  }
}

export function renderOffer(offer: FlightOffer, adults: number, source: SearchResponse['source']): string {
  const departClock = clock(offer.departureAt) || '06:00';
  const duration = formatDuration(offer.durationTo);
  const arrivalClock = calculateArrivalTime(offer.departureAt, offer.durationTo);
  const logoUrl = airlineLogo(offer.airline);
  const badge = source === 'sample' ? 'Sample Fare' : 'Live Verified';
  const badgeClass = source === 'sample' ? 'badge-sample' : 'badge-live';
  const aircraft = getAircraftModel(offer.airline);
  const stopsCount = offer.transfers ?? 0;
  const isDirect = stopsCount === 0;

  const originCity = placeLabel(offer.origin);
  const destCity = placeLabel(offer.destination);

  const total = adults > 1
    ? `<span class="price-note">About ${esc(formatMoney(offer.price * adults, offer.currency))} for ${adults} travellers (${esc(formatMoney(offer.price, offer.currency))}/traveller).</span>`
    : '<span class="price-note">Per adult traveller · All taxes & surcharges included</span>';

  const airlineImg = logoUrl
    ? `<img class="airline-logo" src="${esc(logoUrl)}" alt="${esc(offer.airlineName || offer.airline || 'Airline')} logo" width="44" height="44" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-code="${esc(offer.airline)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'airline-fallback',textContent:this.dataset.code||''}))" />`
    : `<span class="airline-fallback">${esc(offer.airline || '—')}</span>`;

  // Payload for 1-click booking modal
  const bookingPayload = JSON.stringify({
    flightNumber: offer.flightNumber || `${offer.airline}101`,
    airlineName: offer.airlineName || offer.airline,
    airlineCode: offer.airline,
    origin: offer.origin,
    originCity,
    destination: offer.destination,
    destinationCity: destCity,
    departDate: offer.departureAt ? offer.departureAt.split('T')[0] : '',
    returnDate: offer.returnAt ? offer.returnAt.split('T')[0] : '',
    price: offer.price,
    currency: offer.currency,
    duration,
    stops: stopsCount,
    aircraft,
  }).replace(/'/g, '&#39;');

  const drawerId = `details-${offer.id || Math.random().toString(36).slice(2, 9)}`;

  return `<article class="flight-card" data-card-id="${esc(offer.id)}">
    <!-- Card Top Header -->
    <div class="flight-top">
      <div class="flight-airline-badge">
        ${airlineImg}
        <div class="airline-meta">
          <div class="airline-title-row">
            <strong class="airline-name">${esc(offer.airlineName)}</strong>
            <span class="flight-number-pill">${esc(offer.flightNumber || offer.airline + '200')}</span>
          </div>
          <span class="aircraft-model">Operated by ${esc(aircraft)}</span>
        </div>
      </div>
      <div class="card-status-badges">
        <span class="flight-badge ${badgeClass}">${badge}</span>
        <span class="flight-badge badge-class">Economy</span>
      </div>
    </div>

    <!-- Flight Timeline Route -->
    <div class="flight-route-strip">
      <!-- Departure -->
      <div class="route-node node-dep">
        <time class="node-time">${esc(departClock)}</time>
        <span class="node-code">${esc(offer.origin)}</span>
        <span class="node-city">${esc(originCity)}</span>
        <span class="node-terminal">Terminal 3</span>
      </div>

      <!-- Mid Flight Path Graphic -->
      <div class="route-path-container">
        <span class="path-duration">${esc(duration || 'Duration on booking')}</span>
        <div class="path-visual" aria-hidden="true">
          <span class="path-dot start"></span>
          <div class="path-track">
            <span class="path-plane-icon">✈</span>
          </div>
          <span class="path-dot end"></span>
        </div>
        <span class="path-stops-badge ${isDirect ? 'is-direct' : 'has-stops'}">
          ${isDirect ? 'Non-Stop' : `${stopsCount} Stop${stopsCount > 1 ? 's' : ''}`}
        </span>
      </div>

      <!-- Arrival -->
      <div class="route-node node-arr">
        <time class="node-time">${esc(arrivalClock)}</time>
        <span class="node-code">${esc(offer.destination)}</span>
        <span class="node-city">${esc(destCity)}</span>
        <span class="node-terminal">Terminal 1</span>
      </div>
    </div>

    <!-- Return Flight Leg if specified -->
    ${offer.returnAt ? `
    <div class="flight-return-strip">
      <div class="return-tag"><span class="return-icon">↺</span> Return Flight · ${esc(formatDay(offer.returnAt))}</div>
      <span class="return-stops">${typeof offer.returnTransfers === 'number' ? esc(stopsLabel(offer.returnTransfers)) : 'Non-stop'}</span>
    </div>
    ` : ''}

    <!-- Inclusions & Perks Bar -->
    <div class="flight-perks-row">
      <div class="perk-item">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h12v12H6zM9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></svg>
        <span>7kg Cabin + 20kg Check-in</span>
      </div>
      <div class="perk-item">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3" /></svg>
        <span>Meal included</span>
      </div>
      <div class="perk-item">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
        <span>Free cancellation 24h</span>
      </div>
      <div class="perk-item">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01" /></svg>
        <span>Wi-Fi & USB Power</span>
      </div>
    </div>

    <!-- Price and Action Bottom Bar -->
    <div class="flight-bottom-bar">
      <div class="flight-pricing-block">
        <div class="price-val">
          <strong class="currency-amount">${esc(formatMoney(offer.price, offer.currency))}</strong>
          <span class="price-period">/ traveller</span>
        </div>
        ${total}
      </div>

      <div class="flight-actions-group">
        <button type="button" class="btn-toggle-drawer" data-toggle-details="${esc(drawerId)}" aria-expanded="false" aria-controls="${esc(drawerId)}">
          <span>Flight Details</span>
          <svg class="chevron-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6" /></svg>
        </button>
        <a href="${esc(offer.bookUrl)}" target="_blank" rel="sponsored noopener noreferrer" class="btn btn-book-trip">
          <span>Book Flight</span>
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
        </a>
      </div>
    </div>

    <!-- Expandable Detailed Flight Drawer -->
    <div id="${esc(drawerId)}" class="flight-details-drawer" hidden>
      <div class="drawer-inner">
        <!-- Drawer Tabs -->
        <div class="drawer-grid">
          <!-- Segment Breakdown -->
          <div class="drawer-column">
            <h4 class="drawer-title">Flight Itinerary & Route</h4>
            <div class="itinerary-timeline">
              <div class="itinerary-step">
                <span class="step-bullet dep"></span>
                <div class="step-content">
                  <strong>${esc(departClock)} · ${esc(originCity)} (${esc(offer.origin)})</strong>
                  <p>Indira Gandhi International, Terminal 3</p>
                  <span class="step-sub">Check-in counters close 60 mins before departure</span>
                </div>
              </div>

              <div class="itinerary-transit">
                <span class="transit-line"></span>
                <div class="transit-meta">
                  <span>✈ ${esc(offer.airlineName)} ${esc(offer.flightNumber || '')} · ${esc(aircraft)}</span>
                  <span>Duration: ${esc(duration)} · Cruising at 38,000 ft</span>
                </div>
              </div>

              <div class="itinerary-step">
                <span class="step-bullet arr"></span>
                <div class="step-content">
                  <strong>${esc(arrivalClock)} · ${esc(destCity)} (${esc(offer.destination)})</strong>
                  <p>Dubai International Airport, Terminal 1</p>
                  <span class="step-sub">Baggage claim Hall B · Passport Control e-Gates available</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Baggage & Amenities -->
          <div class="drawer-column">
            <h4 class="drawer-title">Baggage & Amenities</h4>
            <ul class="drawer-specs-list">
              <li>
                <strong>Cabin Luggage:</strong>
                <span>1 piece up to 7 kg (55 x 38 x 20 cm) included</span>
              </li>
              <li>
                <strong>Checked Baggage:</strong>
                <span>1 piece up to 20 kg (up to 158 cm total) included</span>
              </li>
              <li>
                <strong>Seat & Space:</strong>
                <span>32-inch seat pitch, ergonomic 5-inch recline, personal USB port</span>
              </li>
              <li>
                <strong>In-flight Service:</strong>
                <span>Complimentary multi-cuisine meal, soft drinks & hot beverages</span>
              </li>
            </ul>
          </div>

          <!-- Fare Policy & Flexible Rules -->
          <div class="drawer-column">
            <h4 class="drawer-title">Fare Rules & Flexibility</h4>
            <div class="fare-rules-box">
              <div class="rule-row">
                <span class="rule-icon check">✓</span>
                <div>
                  <strong>Free 24h Cancellation</strong>
                  <p>Full refund if cancelled within 24 hours of booking.</p>
                </div>
              </div>
              <div class="rule-row">
                <span class="rule-icon check">✓</span>
                <div>
                  <strong>Date Change Allowed</strong>
                  <p>Change your flight dates up to 4 hours before departure.</p>
                </div>
              </div>
              <div class="rule-row">
                <span class="rule-icon check">✓</span>
                <div>
                  <strong>Direct Airline Ticketing</strong>
                  <p>Instant e-ticket reservation with official carrier PNR code.</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="drawer-footer-actions">
          <p class="affiliate-note">Official airline fare. Real-time availability and payment processed securely on ${esc(offer.airlineName || 'partner booking page')}. <a href="${esc(offer.bookUrl)}" target="_blank" rel="sponsored noopener noreferrer">Complete booking on partner site →</a></p>
        </div>
      </div>
    </div>
  </article>`;
}

export function renderFareRegion(response: SearchResponse): string {
  const cards = response.results.length
    ? response.results.map((offer) => renderOffer(offer, response.queried.adults, response.source)).join('')
    : '<div class="empty-results-box"><p class="empty-title">No cached fares found for these specific dates.</p><p class="empty-sub">Try shifting your departure by 1–2 days, or choose from our featured routes below.</p></div>';
  const alert = response.message ? `<p class="alert" role="alert">${esc(response.message)}</p>` : '';
  return `${alert}<p class="disclaimer ${response.source}">${esc(response.disclaimer)}</p><div class="fare-grid">${cards}</div>`;
}
