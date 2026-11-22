import { renderFareRegion } from '../lib/flight-card';
import { placeLabel } from '../lib/places';
import { sampleSearch } from '../lib/sample-flights';
import type { FlightOffer, SearchQuery, SearchResponse } from '../lib/types';

function queryFrom(params: URLSearchParams): SearchQuery {
  return {
    origin: (params.get('origin') || 'DEL').toUpperCase(),
    destination: (params.get('destination') || 'DXB').toUpperCase(),
    depart: params.get('depart') || new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
    returnDate: params.get('return') || (params.get('trip') === 'oneway' ? undefined : new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]),
    adults: Number(params.get('adults') || 1) || 1,
    currency: (params.get('currency') || 'USD').toUpperCase(),
    trip: params.get('trip') === 'oneway' ? 'oneway' : 'round',
    subid: params.get('subid') || 'takeotrip-search',
  };
}

let activeBaseResponse: SearchResponse | null = null;
let currentSort: 'best' | 'cheapest' | 'fastest' = 'best';
let currentFilter: 'all' | 'direct' | '1stop' = 'all';

function applyFiltersAndSort(response: SearchResponse): SearchResponse {
  let list = [...response.results];

  // Apply filters
  if (currentFilter === 'direct') {
    list = list.filter((item) => (item.transfers ?? 0) === 0);
  } else if (currentFilter === '1stop') {
    list = list.filter((item) => (item.transfers ?? 0) <= 1);
  }

  // Apply sorting
  if (currentSort === 'cheapest') {
    list.sort((a, b) => a.price - b.price);
  } else if (currentSort === 'fastest') {
    list.sort((a, b) => (a.durationTo || 999) - (b.durationTo || 999));
  }

  return {
    ...response,
    results: list,
  };
}

function updateSummaryUI(query: SearchQuery) {
  const originName = placeLabel(query.origin);
  const destName = placeLabel(query.destination);

  const title = document.querySelector('#results-title');
  if (title) title.textContent = `${originName} (${query.origin}) to ${destName} (${query.destination})`;

  const sumOrigin = document.querySelector('#summary-origin-name');
  if (sumOrigin) sumOrigin.textContent = `${originName} (${query.origin})`;

  const sumDest = document.querySelector('#summary-dest-name');
  if (sumDest) sumDest.textContent = `${destName} (${query.destination})`;

  const sumDates = document.querySelector('#summary-dates-pill');
  if (sumDates) {
    sumDates.textContent = query.returnDate
      ? `${query.depart} ⇄ ${query.returnDate}`
      : `${query.depart} (One way)`;
  }

  const sumAdults = document.querySelector('#summary-adults-pill');
  if (sumAdults) {
    sumAdults.textContent = `${query.adults} Adult${query.adults > 1 ? 's' : ''}`;
  }

  const sumCurrency = document.querySelector('#summary-currency-pill');
  if (sumCurrency) {
    sumCurrency.textContent = query.currency;
  }
}

function bindInteractiveEvents(root: HTMLElement) {
  // Delegate clicks on root
  root.removeEventListener('click', handleRootClick);
  root.addEventListener('click', handleRootClick);

  // Setup toolbar clicks
  document.querySelectorAll<HTMLButtonElement>('[data-sort]').forEach((btn) => {
    btn.onclick = () => {
      document.querySelectorAll('[data-sort]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentSort = (btn.dataset.sort as any) || 'best';
      if (activeBaseResponse) {
        root.innerHTML = renderFareRegion(applyFiltersAndSort(activeBaseResponse));
      }
    };
  });

  document.querySelectorAll<HTMLButtonElement>('[data-filter]').forEach((chip) => {
    chip.onclick = () => {
      document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = (chip.dataset.filter as any) || 'all';
      if (activeBaseResponse) {
        root.innerHTML = renderFareRegion(applyFiltersAndSort(activeBaseResponse));
      }
    };
  });

  // Modify search button
  const modifyBtn = document.querySelector('[data-toggle-modify]');
  const modifyWrapper = document.querySelector('#modify-search-wrapper');
  if (modifyBtn && modifyWrapper) {
    modifyBtn.addEventListener('click', () => {
      const isHidden = modifyWrapper.hasAttribute('hidden');
      if (isHidden) {
        modifyWrapper.removeAttribute('hidden');
        modifyBtn.setAttribute('aria-expanded', 'true');
      } else {
        modifyWrapper.setAttribute('hidden', '');
        modifyBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }
}

function handleRootClick(e: MouseEvent) {
  const target = e.target as HTMLElement;

  // 1. Toggle Flight Details Drawer
  const toggleBtn = target.closest<HTMLButtonElement>('[data-toggle-details]');
  if (toggleBtn) {
    const drawerId = toggleBtn.getAttribute('data-toggle-details');
    if (drawerId) {
      const drawer = document.getElementById(drawerId);
      if (drawer) {
        const isHidden = drawer.hasAttribute('hidden');
        if (isHidden) {
          drawer.removeAttribute('hidden');
          toggleBtn.setAttribute('aria-expanded', 'true');
        } else {
          drawer.setAttribute('hidden', '');
          toggleBtn.setAttribute('aria-expanded', 'false');
        }
      }
    }
    return;
  }
}

export async function bootResults() {
  const root = document.querySelector<HTMLElement>('#fare-results');
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const hasOrigin = Boolean(params.get('origin'));
  const query = queryFrom(params);

  updateSummaryUI(query);
  bindInteractiveEvents(root);

  root.setAttribute('aria-busy', 'true');

  try {
    if (!hasOrigin) {
      // Direct visit to /search without parameters: supply rich showcase routes
      const fallback = sampleSearch(query);
      activeBaseResponse = fallback;
      root.innerHTML = renderFareRegion(applyFiltersAndSort(fallback));
      return;
    }

    const response = await fetch(`/api/flights?${params.toString()}`);
    const data = (await response.json()) as SearchResponse;

    if (response.status === 429 || data.error === 'rate_limited') {
      root.insertAdjacentHTML(
        'afterbegin',
        `<p class="alert" role="alert">${data.message || 'Please wait a minute and try again.'}</p>`
      );
      return;
    }

    if (!response.ok || data.ok === false) {
      root.insertAdjacentHTML(
        'afterbegin',
        `<p class="alert" role="alert">${data.message || 'The fare service did not respond.'}</p>`
      );
      return;
    }

    activeBaseResponse = data;
    root.innerHTML = renderFareRegion(applyFiltersAndSort(data));
    if (data.queried) updateSummaryUI(data.queried);
  } catch {
    const fallback = sampleSearch(query);
    fallback.disclaimer =
      'Sample fares because the fare service did not respond. These are not live prices.';
    activeBaseResponse = fallback;
    root.innerHTML = renderFareRegion(applyFiltersAndSort(fallback));
  } finally {
    root.setAttribute('aria-busy', 'false');
  }
}
