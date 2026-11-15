const headers = { 'x-takeotrip-request': 'visa' };

export function bootVisaTrack() {
  const root = document.querySelector<HTMLElement>('#visa-track');
  if (!root) return;
  const ref = location.pathname.split('/').filter(Boolean).pop() || '';
  const secret = new URLSearchParams(location.search).get('k') || '';
  const missing = root.querySelector<HTMLElement>('[data-missing]');
  const panel = root.querySelector<HTMLElement>('[data-panel]');
  const load = async () => {
    const response = await fetch(`/api/visa/track?ref=${encodeURIComponent(ref)}&k=${encodeURIComponent(secret)}`);
    if (!response.ok) {
      if (missing) missing.hidden = false;
      return;
    }
    const body = await response.json() as { application: {
      ref: string; countryName: string; status: string;
      history: { at: string; status: string }[];
      messages: { at: string; body: string }[];
      notes: { at: string; body: string }[];
      canUpload: boolean;
    } };
    if (panel) panel.hidden = false;
    const line = root.querySelector('[data-ref-line]');
    if (line) line.textContent = `${body.application.ref} · ${body.application.countryName}`;
    const status = root.querySelector('[data-status]');
    if (status) status.textContent = body.application.status.replaceAll('_', ' ');
    const history = root.querySelector('[data-history]');
    if (history) {
      history.innerHTML = '';
      for (const item of body.application.history) {
        const li = document.createElement('li');
        li.textContent = `${item.at.slice(0, 16).replace('T', ' ')} · ${item.status.replaceAll('_', ' ')}`;
        history.append(li);
      }
    }
    const messages = root.querySelector('[data-messages]');
    if (messages) {
      messages.innerHTML = '';
      const rows = [...body.application.messages, ...body.application.notes];
      if (!rows.length) {
        const li = document.createElement('li');
        li.textContent = 'No messages yet.';
        messages.append(li);
      }
      for (const item of rows) {
        const li = document.createElement('li');
        li.textContent = item.body;
        messages.append(li);
      }
    }
    const upload = root.querySelector<HTMLElement>('[data-upload]');
    if (upload) upload.hidden = !body.application.canUpload;
  };
  root.querySelector('[data-send-file]')?.addEventListener('click', async () => {
    const file = root.querySelector<HTMLInputElement>('[data-extra]')?.files?.[0];
    const error = root.querySelector('[data-upload-error]');
    if (!file) return;
    const response = await fetch('/api/visa/upload', {
      method: 'POST',
      headers: { ...headers, 'content-type': file.type, 'x-visa-ref': ref, 'x-visa-secret': secret, 'x-visa-kind': 'extra', 'x-visa-mime': file.type },
      body: file,
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({})) as { message?: string };
      if (error) error.textContent = body.message || 'Upload failed.';
      return;
    }
    if (error) error.textContent = 'Uploaded.';
  });
  root.querySelector('[data-delete]')?.addEventListener('click', async () => {
    if (!confirm('Delete the documents and personal details for this application?')) return;
    const response = await fetch('/api/visa/track/delete', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ ref, secret }),
    });
    if (response.ok && panel) {
      panel.innerHTML = '<p>Your documents and personal details were deleted.</p>';
      panel.hidden = false;
    }
  });
  void load();
}
