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

      // Top Quick Chips Strip for popular hubs
      const chipsWrap = document.createElement('div');
      chipsWrap.className = 'suggest-quick-strip';
      const label = document.createElement('span');
      label.className = 'suggest-quick-label';
      label.textContent = 'Popular Hubs:';
      chipsWrap.appendChild(label);
      const POPULAR_CODES = ['DEL', 'BOM', 'BLR', 'GOI', 'DXB', 'BKK', 'SIN', 'LHR'];
      POPULAR_CODES.forEach((c) => {
        const p = placeByCode(c);
        if (!p) return;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'suggest-quick-pill';
        chip.textContent = `${p.city} (${p.code})`;
        chip.addEventListener('mousedown', (event) => {
          event.preventDefault();
          choose(suggestionView(p));
        });
        chipsWrap.appendChild(chip);
      });
      list.appendChild(chipsWrap);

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
      const isPrefilled = term === 'Delhi (DEL)' || term === 'Dubai (DXB)' || term.includes('(');
      const local = filterPlaces(isPrefilled ? '' : term);
      items = local.map(fromPlace);
      if (!term || isPrefilled) {
        const priority = ['DEL', 'BOM', 'BLR', 'GOI', 'DXB', 'BKK', 'SIN', 'LHR', 'JFK', 'DPS', 'KUL', 'MLE', 'HYD', 'CCU', 'MAA', 'COK'];
        items.sort((a, b) => {
          const idxA = priority.indexOf(a.code);
          const idxB = priority.indexOf(b.code);
          if (idxA !== -1 && idxB !== -1) return idxA - idxB;
          if (idxA !== -1) return -1;
          if (idxB !== -1) return 1;
          return a.code.localeCompare(b.code);
        });
      }
      paint();
      if (term.length < 2 || isPrefilled) return;
      try {
        const remote = await remotePlaces(term);
        const seen = new Set(items.map((item) => item.code));
        const combined = [...remote.filter((item) => !seen.has(item.code)), ...items];
        combined.sort((a, b) => a.code.localeCompare(b.code));
        items = combined;
        paint();
      } catch { /* local list remains */ }
    };
    input.addEventListener('input', () => {
      field.classList.add('is-editing');
      window.clearTimeout(timer);
      timer = window.setTimeout(() => { void load(); }, 180);
    });
    input.addEventListener('place-refresh', () => paintFace(field, input));
    input.addEventListener('focus', () => {
      field.classList.add('is-editing');
      input.select();
      void load();
    });
    input.addEventListener('click', () => {
      field.classList.add('is-editing');
      input.select();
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

// ================= CUSTOM SELECT REPLACEMENT (ZERO OS NATIVE BLACK ARROWS) =================
export function initCustomSelects(root: ParentNode = document) {
  root.querySelectorAll<HTMLSelectElement>('select.trego-select, .trego-select, .trego-cabin-selector select').forEach((sel) => {
    if (sel.dataset.customized === '1' || sel.dataset.customEnhanced === 'true') return;
    sel.dataset.customized = '1';
    sel.dataset.customEnhanced = 'true';
    sel.style.display = 'none';

    const wrap = document.createElement('div');
    wrap.className = 'trego-custom-select-wrap';
    wrap.style.position = 'relative';
    wrap.style.width = '100%';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'trego-custom-select-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');

    const selectedOpt = sel.options[sel.selectedIndex] || sel.options[0];
    const valSpan = document.createElement('span');
    valSpan.className = 'trego-custom-select-val';
    valSpan.textContent = selectedOpt ? selectedOpt.textContent : '';

    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    arrow.setAttribute('class', 'trego-custom-select-arrow');
    arrow.setAttribute('width', '16');
    arrow.setAttribute('height', '16');
    arrow.setAttribute('viewBox', '0 0 24 24');
    arrow.setAttribute('fill', 'none');
    arrow.setAttribute('stroke', 'currentColor');
    arrow.setAttribute('stroke-width', '2.5');
    arrow.setAttribute('stroke-linecap', 'round');
    arrow.setAttribute('stroke-linejoin', 'round');
    arrow.innerHTML = '<path d="M6 9l6 6 6-6"/>';

    btn.appendChild(valSpan);
    btn.appendChild(arrow);

    const menu = document.createElement('ul');
    menu.className = 'trego-custom-select-menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    Array.from(sel.options).forEach((opt, idx) => {
      const li = document.createElement('li');
      li.setAttribute('role', 'option');
      li.dataset.val = opt.value;
      li.textContent = opt.textContent;
      if (idx === sel.selectedIndex) li.classList.add('selected');
      li.addEventListener('click', (e) => {
        e.stopPropagation();
        sel.value = opt.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        valSpan.textContent = opt.textContent;
        menu.querySelectorAll('li').forEach((item) => item.classList.remove('selected'));
        li.classList.add('selected');
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      });
      menu.appendChild(li);
    });

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !menu.hidden;
      document.querySelectorAll<HTMLElement>('.trego-custom-select-menu').forEach((m) => {
        m.hidden = true;
      });
      document.querySelectorAll<HTMLElement>('.trego-custom-select-btn').forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        menu.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    sel.addEventListener('change', () => {
      const activeOpt = sel.options[sel.selectedIndex];
      if (activeOpt) {
        valSpan.textContent = activeOpt.textContent;
        menu.querySelectorAll('li').forEach((li) => {
          li.classList.toggle('selected', li.dataset.val === activeOpt.value);
        });
      }
    });

    wrap.appendChild(btn);
    wrap.appendChild(menu);
    sel.parentNode?.insertBefore(wrap, sel.nextSibling);
  });

  if (typeof window !== 'undefined' && !(window as any).__tregoSelectClickBound) {
    (window as any).__tregoSelectClickBound = true;
    document.addEventListener('click', () => {
      document.querySelectorAll<HTMLElement>('.trego-custom-select-menu').forEach((m) => {
        m.hidden = true;
      });
      document.querySelectorAll<HTMLElement>('.trego-custom-select-btn').forEach((b) => {
        b.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

// ================= RICH AUTOCOMPLETE FOR HOTELS, CARS, HOLIDAYS, VISA =================
export function initCustomAutocompletes(root: ParentNode = document) {
  const dataPresets: Record<string, { label: string; value: string; desc?: string }[]> = {
    hotel: [
      { label: '🌴 Goa, India', value: 'Goa (GOI)', desc: 'Beach resorts, shacks & sunsets' },
      { label: '🏙️ Dubai, UAE', value: 'Dubai (DXB)', desc: 'Luxury stays, Burj Khalifa & malls' },
      { label: '🌺 Bali, Indonesia', value: 'Bali (DPS)', desc: 'Ubud villas, Seminyak beaches' },
      { label: '⛩️ Bangkok, Thailand', value: 'Bangkok (BKK)', desc: 'Riverside hotels & nightlife' },
      { label: '🦁 Singapore', value: 'Singapore (SIN)', desc: 'Marina Bay Sands & city center' },
      { label: '🎡 London, United Kingdom', value: 'London (LHR)', desc: 'Mayfair, Soho & Thames' },
      { label: '🗼 Paris, France', value: 'Paris (CDG)', desc: 'Champs-Élysées & boutique stays' },
      { label: '🌸 Tokyo / Kyoto, Japan', value: 'Tokyo (NRT)', desc: 'Shinjuku, Ginza & historic ryokans' }
    ],
    car: [
      { label: '✈️ Dubai International Airport', value: 'Dubai International (DXB)', desc: 'Terminal 1 & 3 Rental Counters' },
      { label: '🌴 Goa Dabolim / Mopa Airport', value: 'Goa Airport (GOI/GOX)', desc: 'North & South Goa Drop-off' },
      { label: '✈️ Delhi IGI Airport', value: 'Delhi Airport (DEL)', desc: 'Terminal 3 Car Hub' },
      { label: '✈️ Mumbai Chhatrapati Shivaji Airport', value: 'Mumbai Airport (BOM)', desc: 'Terminal 2 Rental Pick-up' },
      { label: '✈️ London Heathrow Airport', value: 'London Heathrow (LHR)', desc: 'Car Rental Village & Terminals' },
      { label: '🏔️ Zurich Airport', value: 'Zurich Airport (ZRH)', desc: 'Swiss Alps Self-Drive Hub' }
    ],
    'holiday-origin': [
      { label: '🇮🇳 New Delhi', value: 'Delhi (DEL)', desc: 'Indira Gandhi Int\'l Airport' },
      { label: '🇮🇳 Mumbai', value: 'Mumbai (BOM)', desc: 'Chhatrapati Shivaji Int\'l Airport' },
      { label: '🇮🇳 Bengaluru', value: 'Bengaluru (BLR)', desc: 'Kempegowda Int\'l Airport' },
      { label: '🇮🇳 Kolkata', value: 'Kolkata (CCU)', desc: 'Netaji Subhash Chandra Bose Airport' },
      { label: '🇮🇳 Chennai', value: 'Chennai (MAA)', desc: 'Chennai Int\'l Airport' },
      { label: '🇮🇳 Hyderabad', value: 'Hyderabad (HYD)', desc: 'Rajiv Gandhi Int\'l Airport' },
      { label: '🇮🇳 Ahmedabad', value: 'Ahmedabad (AMD)', desc: 'Sardar Vallabhbhai Patel Airport' },
      { label: '🇮🇳 Pune', value: 'Pune (PNQ)', desc: 'Pune Int\'l Airport' }
    ],
    'holiday-dest': [
      { label: '🌴 Bali 5D/4N Package', value: 'Bali, Indonesia', desc: 'Private Pool Villa, Nusa Penida tour' },
      { label: '✨ Dubai Luxury 6D/5N Package', value: 'Dubai, UAE', desc: 'Desert Safari, Burj Khalifa 124F & Dhow' },
      { label: '🏖️ Thailand Beach Escape 5D/4N', value: 'Thailand (Phuket & Krabi)', desc: 'Phi Phi Islands, 4-Star Beachfront' },
      { label: '🌊 Maldives Overwater Villa 4D/3N', value: 'Maldives', desc: 'Speedboat transfers, All-Inclusive' },
      { label: '🏔️ Kashmir Paradise 6D/5N', value: 'Kashmir & Gulmarg', desc: 'Houseboat stay, Gondola Cable Car' },
      { label: '🏰 Europe Grand Tour 7D/6N', value: 'Switzerland & Paris', desc: 'Mt Titlis, Eiffel Tower & Seine Cruise' },
      { label: '🌸 Japan Highlights 7D/6N', value: 'Japan (Tokyo & Kyoto)', desc: 'Shinkansen Bullet Train, Mt Fuji' }
    ],
    visa: [
      { label: '🇹🇭 Thailand', value: 'Thailand', desc: '60 Days Visa-Free for Indian Citizens' },
      { label: '🇲🇾 Malaysia', value: 'Malaysia', desc: '30 Days Visa-Free Entry' },
      { label: '🇦🇪 UAE / Dubai', value: 'United Arab Emirates', desc: 'Express 24h eVisa & 30/60 Days Tourist' },
      { label: '🇻🇳 Vietnam', value: 'Vietnam', desc: 'Official 3-Day Electronic Visa (eVisa)' },
      { label: '🇸🇬 Singapore', value: 'Singapore', desc: 'Authorized Agent Submission eVisa' },
      { label: '🇮🇩 Indonesia / Bali', value: 'Indonesia', desc: '30 Days Visa on Arrival (VoA) / e-VoA' },
      { label: '🇯🇵 Japan', value: 'Japan', desc: 'Single-Entry eVisa for Tourism' },
      { label: '🇫🇷 France / Schengen', value: 'France', desc: 'Short-Stay Tourist Visa (VFS Appointment)' },
      { label: '🇺🇸 United States (B1/B2)', value: 'United States', desc: 'DS-160 & Embassy Interview Appointment' },
      { label: '🇬🇧 United Kingdom', value: 'United Kingdom', desc: 'Standard Visitor Visa (6 Months)' },
      { label: '🇷🇺 Russia', value: 'Russia', desc: 'Unified Electronic Visa (16 Days)' },
      { label: '🇦🇺 Australia', value: 'Australia', desc: 'Visitor Visa Subclass 600 Online' }
    ]
  };

  root.querySelectorAll<HTMLElement>('[data-autocomplete-custom]').forEach((container) => {
    if (container.dataset.customAutoReady === '1') return;
    container.dataset.customAutoReady = '1';
    const type = container.dataset.autocompleteCustom || '';
    const input = container.querySelector<HTMLInputElement>('input');
    const list = container.querySelector<HTMLUListElement>('ul.suggest');
    const items = dataPresets[type] || [];

    if (!input || !list || items.length === 0) return;

    const render = (query: string = '') => {
      const q = query.trim().toLowerCase();
      const filtered = q
        ? items.filter((it) => it.label.toLowerCase().includes(q) || it.value.toLowerCase().includes(q) || (it.desc && it.desc.toLowerCase().includes(q)))
        : items;

      if (filtered.length === 0) {
        list.innerHTML = '<li class="suggest-empty" style="padding:10px 14px;color:#94a3b8;font-size:12px;font-style:italic;">No matches found. You can type any custom destination!</li>';
        list.hidden = false;
        return;
      }

      list.innerHTML = filtered.map((it) => `
        <li role="option" data-val="${it.value}" style="padding:10px 14px;cursor:pointer;display:flex;flex-direction:column;gap:2px;border-bottom:1px solid #f8fafc;transition:background .15s ease;">
          <div style="font-weight:700;font-size:13.5px;color:#0f172a;">${it.label}</div>
          ${it.desc ? `<div style="font-size:11.5px;color:#64748b;">${it.desc}</div>` : ''}
        </li>
      `).join('');
      list.hidden = false;

      list.querySelectorAll<HTMLElement>('li[data-val]').forEach((li) => {
        li.addEventListener('mouseenter', () => { li.style.background = '#eff6ff'; });
        li.addEventListener('mouseleave', () => { li.style.background = 'transparent'; });
        li.addEventListener('mousedown', (e) => {
          e.preventDefault();
          input.value = li.dataset.val || '';
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          list.hidden = true;
        });
      });
    };

    input.addEventListener('focus', () => {
      input.select();
      render(input.value);
    });

    input.addEventListener('click', (e) => {
      e.stopPropagation();
      render(input.value);
    });

    input.addEventListener('input', () => {
      render(input.value);
    });
  });

  if (typeof window !== 'undefined' && !(window as any).__tregoAutoClickBound) {
    (window as any).__tregoAutoClickBound = true;
    document.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (!target.closest('[data-autocomplete-custom]')) {
        document.querySelectorAll<HTMLElement>('ul.suggest').forEach((ul) => {
          if (ul.closest('[data-autocomplete-custom]')) {
            ul.hidden = true;
          }
        });
      }
    });
  }
}
