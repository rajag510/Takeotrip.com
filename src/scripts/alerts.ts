const KEY = 'takeotrip-alerts';

export function bootAlerts() {
  const dialog = document.querySelector<HTMLElement>('#alert-dialog');
  const form = document.querySelector<HTMLFormElement>('#alert-form');
  const close = document.querySelector('#alert-close');
  const status = document.querySelector('#alert-status');
  const intro = document.querySelector('#alert-intro');
  if (!dialog || !form) return;

  const dismiss = (value: string) => {
    localStorage.setItem(KEY, value);
    dialog.hidden = true;
  };
  close?.addEventListener('click', () => dismiss('dismissed'));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dismiss('dismissed');
  });

  let ready: Promise<{ enabled?: boolean }> | null = null;
  const load = () => {
    if (!ready) ready = fetch('/api/alerts').then((response) => response.json() as Promise<{ enabled?: boolean }>).catch(() => ({ enabled: false }));
    return ready;
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const state = await load();
    if (!state.enabled) {
      if (intro) intro.textContent = 'Fare alerts are coming soon.';
      if (status) status.textContent = 'Nothing was saved.';
      return;
    }
    const data = new FormData(form);
    try {
      const response = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          origin: data.get('origin'),
          destination: data.get('destination'),
          month: data.get('month'),
          targetPrice: data.get('targetPrice'),
          email: data.get('email'),
          website: data.get('website'),
        }),
      });
      const body = await response.json().catch(() => ({})) as { message?: string };
      if (status) status.textContent = body.message || (response.ok ? 'Check your email to confirm.' : 'Could not save that alert.');
      if (response.ok) dismiss('joined');
    } catch {
      if (status) status.textContent = 'Could not reach the alert service.';
    }
  });

  if (localStorage.getItem(KEY)) return;
  const path = location.pathname;
  if (path.startsWith('/admin') || path.startsWith('/visa') && path.includes('/apply') || path.startsWith('/visa/track')) return;
  const show = () => { dialog.hidden = false; void load(); };
  let scrolled = false;
  window.addEventListener('scroll', () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max > 0 && window.scrollY / max > 0.35) scrolled = true;
  }, { passive: true });
  window.setTimeout(() => {
    if (scrolled) show();
    else window.setTimeout(show, 8000);
  }, 12000);
}
