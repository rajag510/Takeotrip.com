import { airlineByCode, buildStatusSearch, localIso, shiftIso, type StatusLink } from '../lib/flight-status';

const RECENT_KEY = 'takeotrip-status-recent';

type Recent = { code: string; flight: string; date: string };

function readRecent(): Recent[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]') as Recent[];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

function remember(item: Recent) {
  const next = [item, ...readRecent().filter((row) => !(row.code === item.code && row.flight === item.flight && row.date === item.date))].slice(0, 5);
  localStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

function applyWindow(form: HTMLFormElement) {
  const select = form.querySelector<HTMLSelectElement>('select[name="airline"]');
  const date = form.querySelector<HTMLInputElement>('input[name="date"]');
  const badge = form.querySelector<HTMLElement>('[data-status-badge]');
  const airline = airlineByCode(select?.value || '');
  if (badge) badge.textContent = airline?.code || '—';
  if (!date) return;
  const today = date.dataset.today || localIso();
  if (airline && airline.dateMin !== null && airline.dateMax !== null) {
    date.min = shiftIso(today, airline.dateMin);
    date.max = shiftIso(today, airline.dateMax);
  } else {
    date.removeAttribute('min');
    date.removeAttribute('max');
  }
}

function render(form: HTMLFormElement, link: StatusLink, openTab: boolean) {
  const error = form.querySelector<HTMLElement>('[data-status-error]');
  const result = form.querySelector<HTMLElement>('[data-status-result]');
  if (!error || !result) return;
  error.textContent = '';
  form.querySelector('input[name="flight"]')?.removeAttribute('aria-invalid');
  result.replaceChildren();
  const sentence = document.createElement('p');
  if (link.fillsFlight && link.fillsDate) {
    sentence.textContent = `${link.name} should open with this flight and date filled in. Status comes from the airline's official site, not Takeotrip.`;
  } else if (link.fillsFlight) {
    sentence.textContent = `${link.name} fills the flight number from this link. The date is not filled there. Copy it if you need to choose the date on their page.`;
  } else {
    sentence.textContent = `This link opens ${link.name} without your flight number. Copy it and paste it on their page. Status comes from the airline's official site, not Takeotrip.`;
  }
  const values = document.createElement('p');
  values.textContent = `Flight number ${link.flight}. Date ${link.date}.`;
  const row = document.createElement('p');
  const anchor = document.createElement('a');
  anchor.href = link.href;
  anchor.target = '_blank';
  anchor.rel = 'noopener';
  anchor.textContent = `Open ${link.name} flight status`;
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn btn-navy';
  copy.textContent = 'Copy flight number';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(link.flight);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = link.flight;
    }
  });
  row.append(anchor, document.createTextNode(' '), copy);
  result.append(sentence, values, row);
  if (openTab) window.open(link.href, '_blank', 'noopener');
}

function showError(form: HTMLFormElement, message: string) {
  const error = form.querySelector<HTMLElement>('[data-status-error]');
  const result = form.querySelector<HTMLElement>('[data-status-result]');
  if (error) error.textContent = message;
  result?.replaceChildren();
  const input = form.querySelector<HTMLInputElement>('input[name="flight"]');
  input?.setAttribute('aria-invalid', 'true');
  input?.focus();
}

function paintRecent(form: HTMLFormElement) {
  const list = form.querySelector<HTMLElement>('[data-status-recent]');
  if (!list) return;
  list.replaceChildren();
  const rows = readRecent();
  if (!rows.length) return;
  const label = document.createElement('p');
  label.className = 'status-note';
  label.textContent = 'Recent searches on this device';
  list.append(label);
  for (const row of rows) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'status-recent';
    button.textContent = `${row.flight} · ${row.date}`;
    button.addEventListener('click', () => {
      const select = form.querySelector<HTMLSelectElement>('select[name="airline"]');
      const flight = form.querySelector<HTMLInputElement>('input[name="flight"]');
      const date = form.querySelector<HTMLInputElement>('input[name="date"]');
      if (select) select.value = row.code;
      if (flight) flight.value = row.flight;
      if (date) date.value = row.date;
      applyWindow(form);
    });
    list.append(button);
  }
}

export function bootFlightStatus() {
  const form = document.querySelector<HTMLFormElement>('#page-status');
  if (!form) return;
  const date = form.querySelector<HTMLInputElement>('input[name="date"]');
  const today = localIso();
  if (date) {
    date.dataset.today = today;
    if (!date.value) date.value = today;
  }
  const params = new URLSearchParams(location.search);
  const select = form.querySelector<HTMLSelectElement>('select[name="airline"]');
  const flight = form.querySelector<HTMLInputElement>('input[name="flight"]');
  if (params.get('airline') && select) select.value = params.get('airline') || '';
  if (params.get('flight') && flight) flight.value = params.get('flight') || '';
  if (params.get('date') && date) date.value = params.get('date') || '';
  applyWindow(form);
  select?.addEventListener('change', () => applyWindow(form));
  flight?.addEventListener('input', () => {
    const compact = flight.value.toUpperCase().replace(/[\s-]+/g, '');
    const match = /^([A-Z0-9]{2})\d{1,4}$/.exec(compact);
    if (match && select && airlineByCode(match[1])) {
      select.value = match[1];
      applyWindow(form);
    }
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = buildStatusSearch({
      airline: select?.value,
      flight: flight?.value || '',
      date: date?.value || '',
      today,
    });
    if (!result.ok) {
      showError(form, result.message);
      return;
    }
    remember({ code: result.plan.link.code, flight: result.plan.link.flight, date: result.plan.link.date });
    paintRecent(form);
    render(form, result.plan.link, true);
  });
  paintRecent(form);
  if (params.get('flight') && params.get('date')) {
    const result = buildStatusSearch({
      airline: select?.value,
      flight: flight?.value || '',
      date: date?.value || '',
      today,
    });
    if (result.ok) render(form, result.plan.link, false);
    else showError(form, result.message);
  }
}
