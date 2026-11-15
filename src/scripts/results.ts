import { renderFareRegion } from '../lib/flight-card';
import { placeLabel } from '../lib/places';
import { sampleSearch } from '../lib/sample-flights';
import type { SearchQuery, SearchResponse } from '../lib/types';

function queryFrom(params: URLSearchParams): SearchQuery {
  return {
    origin: (params.get('origin') || '').toUpperCase(),
    destination: (params.get('destination') || '').toUpperCase(),
    depart: params.get('depart') || '',
    returnDate: params.get('return') || undefined,
    adults: Number(params.get('adults') || 1) || 1,
    currency: (params.get('currency') || 'INR').toUpperCase(),
    trip: params.get('trip') === 'oneway' ? 'oneway' : 'round',
    subid: params.get('subid') || 'takeotrip-search',
  };
}

export async function bootResults() {
  const root = document.querySelector<HTMLElement>('#fare-results');
  if (!root) return;
  const params = new URLSearchParams(location.search);
  if (!params.get('origin')) return;
  root.setAttribute('aria-busy', 'true');
  try {
    const response = await fetch(`/api/flights?${params.toString()}`);
    const data = await response.json() as SearchResponse;
    if (response.status === 429 || data.error === 'rate_limited') {
      root.insertAdjacentHTML('afterbegin', `<p class="alert" role="alert">${data.message || 'Please wait a minute and try again.'}</p>`);
      return;
    }
    if (!response.ok || data.ok === false) {
      root.insertAdjacentHTML('afterbegin', `<p class="alert" role="alert">${data.message || 'The fare service did not respond.'}</p>`);
      return;
    }
    root.innerHTML = renderFareRegion(data);
    const title = document.querySelector('#results-title');
    if (title && data.queried) title.textContent = `${placeLabel(data.queried.origin)} to ${placeLabel(data.queried.destination)}`;
  } catch {
    const fallback = sampleSearch(queryFrom(params));
    fallback.disclaimer = 'Sample fares because the fare service did not respond. These are not live prices.';
    root.innerHTML = renderFareRegion(fallback);
  } finally {
    root.setAttribute('aria-busy', 'false');
  }
}
