type Payload = {
  ok?: boolean;
  blocked?: boolean;
  message?: string;
  disclaimer?: string;
  positions?: { icao24: string; latitude: number; longitude: number; altitude: number | null; onGround: boolean }[];
};

export function bootPositions() {
  const button = document.querySelector<HTMLButtonElement>('#load-positions');
  const status = document.querySelector<HTMLElement>('#position-status');
  const list = document.querySelector<HTMLElement>('#position-list');
  if (!button || !status || !list) return;
  let timer = 0;
  const paint = (body: Payload) => {
    list.replaceChildren();
    status.textContent = body.message || body.disclaimer || '';
    for (const item of body.positions || []) {
      const li = document.createElement('li');
      const height = item.onGround ? 'on ground' : item.altitude === null ? 'altitude not listed' : `${Math.round(item.altitude)} m`;
      li.textContent = `${item.icao24} · ${item.latitude.toFixed(2)}, ${item.longitude.toFixed(2)} · ${height}`;
      list.append(li);
    }
    if ((body.positions || []).length === 0 && body.ok) {
      const li = document.createElement('li');
      li.textContent = 'No positions came back for that area.';
      list.append(li);
    }
  };
  const load = async () => {
    status.textContent = 'Checking…';
    try {
      const response = await fetch('/api/positions');
      const body = await response.json() as Payload;
      paint(body);
      if (body.blocked || !response.ok) {
        window.clearInterval(timer);
        timer = 0;
      } else if (!timer) {
        timer = window.setInterval(() => { void load(); }, 60_000);
      }
    } catch {
      status.textContent = 'The position service did not respond.';
    }
  };
  button.addEventListener('click', () => { void load(); });
}
