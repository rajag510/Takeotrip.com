type FxCard = {
  code: string;
  name: string;
  symbol?: string;
  flag?: string;
  inrPerUnit: number | null;
  previousDate: string | null;
  changePercent: number | null;
  derived?: boolean;
};
type FxBody = {
  ok?: boolean;
  message?: string;
  disclaimer?: string;
  attribution?: string;
  frequency?: string;
  referenceDate?: string;
  fetchedAtIst?: string;
  fetchedAt?: string;
  cacheMs?: number;
  aedPeg?: { perUsd: number; label: string; url: string };
  currencies?: { code: string; name: string; flag?: string; symbol?: string; derived?: boolean }[];
  ratesPerInr?: Record<string, number>;
  cards?: FxCard[];
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function refDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return `${Number(match[3])} ${MONTHS[Number(match[2]) - 1]} ${match[1]}`;
}

function inrText(value: number): string {
  const digits = value >= 1 ? 2 : 4;
  return new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: digits }).format(value);
}

function amountText(value: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value);
}

let loading: Promise<FxBody> | null = null;

function loadFx(force = false): Promise<FxBody> {
  if (force) loading = null;
  if (!loading) {
    loading = fetch('/api/fx')
      .then((response) => response.json() as Promise<FxBody>)
      .catch(() => ({ ok: false, message: 'ECB reference rates are unavailable.' }));
  }
  return loading;
}

function inrFor(code: string, rates: Record<string, number>, peg = 3.6725): number | null {
  if (code === 'INR') return 1;
  if (code === 'AED') {
    const usd = rates.USD;
    if (!usd || usd <= 0) return null;
    return (1 / usd) / peg;
  }
  if (!rates[code] || rates[code] <= 0) return null;
  return 1 / rates[code];
}

function convert(amount: number, from: string, to: string, rates: Record<string, number>, peg = 3.6725): number | null {
  if (!Number.isFinite(amount) || amount < 0) return null;
  const fromInr = inrFor(from, rates, peg);
  const toInr = inrFor(to, rates, peg);
  if (fromInr === null || toInr === null || toInr === 0) return null;
  return (amount * fromInr) / toInr;
}

function money(value: number, code: string, currencies: FxBody['currencies']): string {
  const face = currencies?.find((item) => item.code === code);
  const digits = Math.abs(value) > 0 && Math.abs(value) < 1 ? 4 : 2;
  const formatted = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: digits }).format(value);
  return face?.symbol ? `${face.symbol}${formatted}` : `${formatted} ${code}`;
}

let pageEvents: AbortController | null = null;

function bootPage(body: FxBody) {
  const form = document.querySelector<HTMLFormElement>('#page-fx');
  if (!form || !body.ok || !body.ratesPerInr || !body.currencies) return;
  pageEvents?.abort();
  pageEvents = new AbortController();
  const { signal } = pageEvents;
  const amount = form.querySelector<HTMLInputElement>('input[name="amount"]');
  const from = form.querySelector<HTMLInputElement>('input[name="from"]');
  const to = form.querySelector<HTMLInputElement>('input[name="to"]');
  const result = form.querySelector<HTMLElement>('[data-fx-result]');
  const forward = form.querySelector<HTMLElement>('[data-fx-forward]');
  const back = form.querySelector<HTMLElement>('[data-fx-back]');
  const pair = form.querySelector<HTMLElement>('[data-fx-pair]');
  const meta = form.querySelector<HTMLElement>('[data-fx-meta]');
  const freshText = form.querySelector<HTMLElement>('[data-fx-fresh-text]');
  const dot = form.querySelector<HTMLElement>('[data-fx-dot]');
  const board = document.querySelector<HTMLElement>('[data-fx-board]');
  const error = form.querySelector<HTMLElement>('[data-fx-error]');
  if (!amount || !from || !to || !result || !forward || !back || !pair) return;
  const peg = body.aedPeg?.perUsd || 3.6725;
  const rates = body.ratesPerInr;
  if (error) error.textContent = '';
  const fetched = body.fetchedAt ? new Date(body.fetchedAt).getTime() : 0;
  const fresh = fetched > 0 && Date.now() - fetched < (body.cacheMs || 3_600_000);
  dot?.classList.toggle('is-fresh', fresh);
  if (freshText) freshText.textContent = `Updated ${refDate(body.referenceDate || '')} · fetched ${body.fetchedAtIst || ''}`;
  if (meta) meta.textContent = `${body.disclaimer || ''} ${body.attribution || ''} ${body.frequency || ''}`.trim();

  const paintPicker = (which: 'from' | 'to') => {
    const input = which === 'from' ? from : to;
    const picker = form.querySelector<HTMLElement>(`[data-fx-picker="${which}"]`);
    const currency = body.currencies?.find((item) => item.code === input.value);
    if (!picker || !currency) return;
    const flag = picker.querySelector('[data-fx-flag]');
    const code = picker.querySelector('[data-fx-code]');
    const name = picker.querySelector('[data-fx-name]');
    if (flag) flag.textContent = currency.flag || '';
    if (code) code.textContent = currency.code;
    if (name) name.textContent = currency.name;
  };
  const paint = () => {
    paintPicker('from');
    paintPicker('to');
    pair.textContent = `${from.value} ⇄ ${to.value}`;
    const value = convert(Number(amount.value), from.value, to.value, rates, peg);
    const oneForward = convert(1, from.value, to.value, rates, peg);
    const oneBack = convert(1, to.value, from.value, rates, peg);
    if (value === null || oneForward === null || oneBack === null) {
      result.textContent = 'Enter an amount in one of the listed currencies.';
      forward.textContent = '';
      back.textContent = '';
      return;
    }
    result.textContent = `${amountText(Number(amount.value))} ${from.value} = ${money(value, to.value, body.currencies)}`;
    forward.textContent = `1 ${from.value} = ${money(oneForward, to.value, body.currencies)}`;
    back.textContent = `1 ${to.value} = ${money(oneBack, from.value, body.currencies)}`;
  };
  const bindPicker = (which: 'from' | 'to') => {
    const picker = form.querySelector<HTMLElement>(`[data-fx-picker="${which}"]`);
    const input = which === 'from' ? from : to;
    const button = picker?.querySelector<HTMLButtonElement>('.fx-picker-btn');
    const pop = picker?.querySelector<HTMLElement>('.fx-picker-pop');
    const search = picker?.querySelector<HTMLInputElement>('input[type="search"]');
    const list = picker?.querySelector<HTMLUListElement>('[role="listbox"]');
    if (!picker || !button || !pop || !search || !list) return;
    let active = 0;
    const draw = () => {
      const term = search.value.trim().toLowerCase();
      const items = (body.currencies || []).filter((item) => !term || item.code.toLowerCase().includes(term) || item.name.toLowerCase().includes(term));
      list.replaceChildren();
      active = 0;
      items.forEach((item, index) => {
        const li = document.createElement('li');
        li.id = `${which}-opt-${index}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', index === 0 ? 'true' : 'false');
        const flag = document.createElement('span');
        flag.className = 'fx-flag';
        flag.setAttribute('aria-hidden', 'true');
        flag.textContent = item.flag || '';
        const copy = document.createElement('span');
        copy.className = 'fx-picker-copy';
        const strong = document.createElement('strong');
        strong.textContent = item.code;
        const small = document.createElement('small');
        small.textContent = item.derived ? `${item.name} · derived peg` : item.name;
        copy.append(strong, small);
        const symbol = document.createElement('span');
        symbol.className = 'fx-symbol';
        symbol.textContent = item.symbol || '';
        li.append(flag, copy, symbol);
        li.addEventListener('mousedown', (event) => {
          event.preventDefault();
          input.value = item.code;
          close();
          paint();
        });
        list.append(li);
      });
      if (items[0]) search.setAttribute('aria-activedescendant', items.length ? `${which}-opt-0` : '');
    };
    const close = () => {
      pop.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      search.removeAttribute('aria-activedescendant');
    };
    const open = () => {
      pop.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      search.value = '';
      draw();
      search.focus();
    };
    button.addEventListener('click', () => (pop.hidden ? open() : close()), { signal });
    search.addEventListener('input', draw, { signal });
    search.addEventListener('keydown', (event) => {
      const options = [...list.querySelectorAll<HTMLElement>('[role="option"]')];
      if (event.key === 'Escape') { close(); button.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active = event.key === 'ArrowDown' ? Math.min(options.length - 1, active + 1) : Math.max(0, active - 1);
        options.forEach((option, index) => option.setAttribute('aria-selected', index === active ? 'true' : 'false'));
        if (options[active]) search.setAttribute('aria-activedescendant', options[active].id);
      }
      if (event.key === 'Enter' && options[active]) {
        event.preventDefault();
        options[active].dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      }
    }, { signal });
    document.addEventListener('click', (event) => {
      if (!picker.contains(event.target as Node)) close();
    }, { signal });
  };

  form.addEventListener('submit', (event) => event.preventDefault(), { signal });
  amount.addEventListener('input', paint, { signal });
  form.querySelector('[data-fx-swap]')?.addEventListener('click', () => {
    const next = from.value;
    from.value = to.value;
    to.value = next;
    form.querySelector('[data-fx-swap]')?.classList.toggle('is-turned');
    paint();
  }, { signal });
  bindPicker('from');
  bindPicker('to');
  paint();
  if (!board) return;
  board.replaceChildren();
  for (const card of body.cards || []) {
    if (card.inrPerUnit === null) continue;
    const item = document.createElement('article');
    item.className = 'fx-card';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fx-card-btn';
    const head = document.createElement('span');
    head.className = 'fx-card-head';
    const flag = document.createElement('span');
    flag.className = 'fx-flag';
    flag.setAttribute('aria-hidden', 'true');
    flag.textContent = card.flag || '';
    const title = document.createElement('span');
    const code = document.createElement('strong');
    code.textContent = card.code;
    const name = document.createElement('small');
    name.textContent = card.name;
    title.append(code, name);
    const symbol = document.createElement('span');
    symbol.className = 'fx-symbol';
    symbol.textContent = card.symbol || '';
    head.append(flag, title, symbol);
    const rate = document.createElement('span');
    rate.className = 'fx-rate';
    rate.textContent = `1 ${card.code} = ₹${inrText(card.inrPerUnit)}`;
    const change = document.createElement('span');
    change.className = 'fx-change';
    if (card.derived) {
      change.textContent = body.aedPeg?.label || 'Derived from the official USD peg';
    } else if (card.changePercent === null || !card.previousDate) {
      change.textContent = 'No earlier ECB rate in this response.';
    } else if (card.changePercent === 0) {
      change.textContent = `No change versus ${refDate(card.previousDate)}.`;
    } else {
      const word = card.changePercent > 0 ? 'Up' : 'Down';
      change.textContent = `${word} ${Math.abs(card.changePercent).toFixed(2)}% versus ${refDate(card.previousDate)}.`;
    }
    button.append(head, rate, change);
    button.addEventListener('click', () => {
      from.value = card.code;
      to.value = 'INR';
      paint();
      amount.focus();
    });
    item.append(button);
    if (card.derived && body.aedPeg?.url) {
      const cite = document.createElement('a');
      cite.href = body.aedPeg.url;
      cite.target = '_blank';
      cite.rel = 'noopener';
      cite.textContent = 'Central Bank of the UAE';
      item.append(cite);
    }
    board.append(item);
  }
}

function showPageError(message: string) {
  const error = document.querySelector<HTMLElement>('[data-fx-error]');
  const result = document.querySelector<HTMLElement>('[data-fx-result]');
  const board = document.querySelector<HTMLElement>('[data-fx-board]');
  if (error) error.textContent = message;
  if (result) result.textContent = '';
  if (board) board.textContent = 'The currency board is empty because the reference rates did not load.';
  const pair = document.querySelector<HTMLElement>('[data-fx-pair]');
  const forward = document.querySelector<HTMLElement>('[data-fx-forward]');
  const backLine = document.querySelector<HTMLElement>('[data-fx-back]');
  if (pair) pair.textContent = '';
  if (forward) forward.textContent = '';
  if (backLine) backLine.textContent = '';
}

export function bootFx() {
  const page = document.querySelector('#page-fx');
  if (!page) return;
  const run = (force = false) => {
    void loadFx(force).then((body) => {
      if (!body.ok) showPageError(body.message || 'ECB reference rates are unavailable.');
      else bootPage(body);
    });
  };
  run();
  window.addEventListener('focus', () => run(true));
}
