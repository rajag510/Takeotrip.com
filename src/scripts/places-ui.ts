import { filterPlaces, parsePlaceCode, placeByCode, type Place } from '../lib/places';
import { suggestionView, type SuggestionView } from '../lib/search-face';

function fromPlace(place: Place): SuggestionView {
  return suggestionView(place);
}

function paintFace(field: HTMLElement, input: HTMLInputElement) {
  const cityEl = field.querySelector<HTMLElement>('[data-place-city]');
  const metaEl = field.querySelector<HTMLElement>('[data-place-meta]');
  if (!cityEl || !metaEl) return;
  const code = parsePlaceCode(input.value);
  const place = code ? placeByCode(code) : undefined;
  if (place && input.value.trim()) {
    const view = suggestionView(place);
    cityEl.textContent = view.city;
    metaEl.textContent = `${view.code} · ${view.detail}`;
    field.classList.add('has-place');
    return;
  }
  field.classList.remove('has-place');
  if (input.value.trim()) {
    cityEl.textContent = input.value.trim();
    metaEl.textContent = 'City or airport';
    return;
  }
  cityEl.textContent = input.id === 'destination' ? 'Where to' : 'Where from';
  metaEl.textContent = 'City or airport';
}

async function remotePlaces(term: string): Promise<Suggestion[]> {
  const response = await fetch(`/api/places?term=${encodeURIComponent(term)}`);
  if (!response.ok) return [];
  const data = await response.json() as { places?: Place[] };
  return (data.places || []).map((place) => suggestionView(place));
}

export function initPlaces(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-autocomplete]').forEach((field) => {
    if (field.dataset.ready) return;
    field.dataset.ready = '1';
    const input = field.querySelector<HTMLInputElement>('input');
    const list = field.querySelector<HTMLUListElement>('[role="listbox"]');
    if (!input || !list) return;
    let items: SuggestionView[] = [];
    let active = -1;
    let timer = 0;
    const listId = list.id || `list-${Math.random().toString(36).slice(2)}`;
    list.id = listId;
    list.classList.add('suggest');
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-controls', listId);
    input.setAttribute('aria-expanded', 'false');
    input.autocomplete = 'off';
    paintFace(field, input);

    const choose = (item: SuggestionView) => {
      input.value = item.label;
      field.classList.remove('is-editing');
      paintFace(field, input);
      close();
    };
    const close = () => {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      input.removeAttribute('aria-activedescendant');
      active = -1;
    };
    const paint = () => {
      list.replaceChildren();
      if (!items.length) { close(); return; }
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      items.forEach((item, index) => {
        const li = document.createElement('li');
        li.id = `${listId}-opt-${index}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', index === active ? 'true' : 'false');
        const main = document.createElement('span');
        main.className = 'suggest-main';
        const city = document.createElement('strong');
        city.textContent = item.city;
        const detail = document.createElement('span');
        detail.className = 'suggest-detail';
        detail.textContent = item.detail;
        main.append(city, detail);
        const code = document.createElement('span');
        code.className = 'suggest-code';
        code.textContent = item.code;
        li.append(main, code);
        li.addEventListener('mousedown', (event) => {
          event.preventDefault();
          choose(item);
        });
        li.addEventListener('mouseenter', () => {
          active = index;
          list.querySelectorAll<HTMLElement>('[role="option"]').forEach((option, optionIndex) => {
            option.setAttribute('aria-selected', optionIndex === active ? 'true' : 'false');
          });
          input.setAttribute('aria-activedescendant', li.id);
        });
        list.append(li);
      });
      if (active >= 0) {
        input.setAttribute('aria-activedescendant', `${listId}-opt-${active}`);
        list.querySelector<HTMLElement>(`#${CSS.escape(`${listId}-opt-${active}`)}`)?.scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    };
    const load = async () => {
      const term = input.value.trim();
      items = filterPlaces(term).slice(0, 6).map(fromPlace);
      paint();
      if (term.length < 2) return;
      try {
        const remote = await remotePlaces(term);
        const seen = new Set(items.map((item) => item.code));
        items = [...remote.filter((item) => !seen.has(item.code)), ...items].slice(0, 8);
        paint();
      } catch { /* local list remains */ }
    };
    input.addEventListener('input', () => {
      field.classList.add('is-editing');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { void load(); }, 220);
    });
    input.addEventListener('place-refresh', () => paintFace(field, input));
    input.addEventListener('focus', () => {
      field.classList.add('is-editing');
      void load();
    });
    input.addEventListener('keydown', (event) => {
      if (list.hidden && event.key !== 'ArrowDown') return;
      if (event.key === 'ArrowDown') { event.preventDefault(); active = Math.min(items.length - 1, active + 1); paint(); }
      if (event.key === 'ArrowUp') { event.preventDefault(); active = Math.max(0, active - 1); paint(); }
      if (event.key === 'Escape') close();
      if (event.key === 'Enter' && active >= 0 && items[active]) {
        event.preventDefault();
        choose(items[active]);
      }
    });
    input.addEventListener('blur', () => window.setTimeout(() => {
      close();
      field.classList.remove('is-editing');
      paintFace(field, input);
    }, 120));
  });

  document.querySelectorAll<HTMLFormElement>('[data-fare-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      const origin = form.querySelector<HTMLInputElement>('[name="origin"]');
      const destination = form.querySelector<HTMLInputElement>('[name="destination"]');
      const error = form.querySelector<HTMLElement>('[data-form-error]');
      const originCode = parsePlaceCode(origin?.value || '');
      const destinationCode = parsePlaceCode(destination?.value || '');
      const depart = form.querySelector<HTMLInputElement>('[name="depart"]')?.value || '';
      const back = form.querySelector<HTMLInputElement>('[name="return"]');
      if (!originCode || !destinationCode || originCode === destinationCode) {
        event.preventDefault();
        if (error) error.textContent = 'Choose both cities from the list, or type a 3-letter code such as DEL.';
        return;
      }
      if (back && !back.disabled && back.value && back.value < depart) {
        event.preventDefault();
        if (error) error.textContent = 'The return date is before departure.';
        return;
      }
      if (origin) origin.value = originCode;
      if (destination) destination.value = destinationCode;
    });
  });
}
