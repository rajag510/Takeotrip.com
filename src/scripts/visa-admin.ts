const headers = { 'x-takeotrip-request': 'visa' };

type Row = { ref: string; countryName: string; status: string; fullName: string; email: string; createdAt: string };

export function bootVisaAdmin() {
  const root = document.querySelector<HTMLElement>('#visa-admin');
  if (!root) return;
  const login = root.querySelector<HTMLFormElement>('#visa-login');
  const desk = root.querySelector<HTMLElement>('#visa-desk');
  const list = root.querySelector<HTMLElement>('[data-list]');
  const detail = root.querySelector<HTMLElement>('[data-detail]');
  const showDesk = async () => {
    const me = await fetch('/api/visa/admin/me');
    if (!me.ok) return;
    const body = await me.json() as { email: string };
    if (login) login.hidden = true;
    if (desk) desk.hidden = false;
    const email = root.querySelector('[data-email]');
    if (email) email.textContent = body.email;
    await refresh();
  };
  const refresh = async () => {
    const status = root.querySelector<HTMLSelectElement>('#filter-status')?.value || '';
    const q = root.querySelector<HTMLInputElement>('#filter-q')?.value || '';
    const response = await fetch(`/api/visa/admin/applications?status=${encodeURIComponent(status)}&q=${encodeURIComponent(q)}`);
    if (!response.ok || !list) return;
    const body = await response.json() as { applications: Row[] };
    list.innerHTML = '';
    for (const row of body.applications) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'visa-row';
      button.textContent = `${row.ref} · ${row.fullName} · ${row.countryName} · ${row.status.replaceAll('_', ' ')}`;
      button.addEventListener('click', () => open(row.ref));
      list.append(button);
    }
    if (!body.applications.length) list.textContent = 'No applications.';
  };
  const open = async (ref: string) => {
    const response = await fetch(`/api/visa/admin/applications/${encodeURIComponent(ref)}`);
    if (!response.ok || !detail) return;
    const body = await response.json() as { application: Record<string, unknown> & {
      ref: string; status: string; fullName: string; email: string; passportNumber: string; passportExpiry: string;
      whatsappChat: string | null; files: { kind: string; url: string }[]; notes: { visibility: string; body: string }[];
      messages: { body: string }[];
    } };
    const app = body.application;
    detail.hidden = false;
    detail.innerHTML = '';
    const title = document.createElement('h2');
    title.textContent = `${app.ref} · ${app.fullName}`;
    detail.append(title);
    const meta = document.createElement('p');
    meta.textContent = `${app.email} · passport ${app.passportNumber} · expires ${app.passportExpiry}`;
    detail.append(meta);
    const status = document.createElement('select');
    for (const value of ['submitted', 'under_review', 'documents_needed', 'applied_to_embassy', 'processing', 'approved', 'rejected', 'completed']) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value.replaceAll('_', ' ');
      if (value === app.status) option.selected = true;
      status.append(option);
    }
    const save = document.createElement('button');
    save.type = 'button';
    save.className = 'btn btn-navy';
    save.textContent = 'Update status';
    save.addEventListener('click', async () => {
      await fetch(`/api/visa/admin/applications/${app.ref}/status`, {
        method: 'POST', headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ status: status.value }),
      });
      await open(app.ref);
      await refresh();
    });
    detail.append(status, save);
    for (const file of app.files) {
      const link = document.createElement('a');
      if (!file.url.startsWith('/api/visa/admin/file?')) continue;
      link.href = file.url;
      link.textContent = `Open ${file.kind} (link expires quickly)`;
      link.target = '_blank';
      link.rel = 'noopener';
      detail.append(document.createElement('br'), link);
    }
    if (app.whatsappChat?.startsWith('https://wa.me/')) {
      const chat = document.createElement('a');
      chat.href = app.whatsappChat;
      chat.target = '_blank';
      chat.rel = 'noopener noreferrer';
      chat.textContent = 'WhatsApp chat (wa.me)';
      detail.append(document.createElement('br'), chat);
    }
    const note = document.createElement('textarea');
    const visibility = document.createElement('select');
    for (const value of ['internal', 'user']) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value === 'user' ? 'Visible to applicant' : 'Internal';
      visibility.append(option);
    }
    const addNote = document.createElement('button');
    addNote.type = 'button';
    addNote.textContent = 'Add note';
    addNote.addEventListener('click', async () => {
      await fetch(`/api/visa/admin/applications/${app.ref}/notes`, {
        method: 'POST', headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ body: note.value, visibility: visibility.value }),
      });
      note.value = '';
      await open(app.ref);
    });
    const message = document.createElement('textarea');
    const send = document.createElement('button');
    send.type = 'button';
    send.textContent = 'Message applicant';
    send.addEventListener('click', async () => {
      await fetch(`/api/visa/admin/applications/${app.ref}/message`, {
        method: 'POST', headers: { ...headers, 'content-type': 'application/json' },
        body: JSON.stringify({ body: message.value }),
      });
      message.value = '';
      await open(app.ref);
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Delete application';
    remove.addEventListener('click', async () => {
      if (!confirm('Delete this application and its files?')) return;
      await fetch(`/api/visa/admin/applications/${app.ref}`, { method: 'DELETE', headers });
      detail.hidden = true;
      await refresh();
    });
    detail.append(note, visibility, addNote, message, send, remove);
    for (const item of [...app.notes, ...app.messages]) {
      const p = document.createElement('p');
      p.textContent = 'body' in item ? item.body : '';
      detail.append(p);
    }
  };
  login?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const data = new FormData(login);
    const response = await fetch('/api/visa/admin/login', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        email: data.get('email'),
        password: data.get('password'),
        totp: data.get('totp'),
        website: data.get('website'),
      }),
    });
    const body = await response.json().catch(() => ({})) as { message?: string };
    if (!response.ok) {
      const error = root.querySelector('[data-login-error]');
      if (error) error.textContent = body.message || 'Could not sign in.';
      return;
    }
    await showDesk();
  });
  root.querySelector('[data-logout]')?.addEventListener('click', async () => {
    await fetch('/api/visa/admin/logout', { method: 'POST', headers });
    location.reload();
  });
  root.querySelector('#filter-status')?.addEventListener('change', () => void refresh());
  root.querySelector('#filter-q')?.addEventListener('input', () => void refresh());
  void showDesk();
}
