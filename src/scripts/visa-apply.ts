const headers = { 'x-takeotrip-request': 'visa' };

function stepNodes(root: HTMLElement) {
  return [...root.querySelectorAll<HTMLElement>('[data-step]')];
}

export function bootVisaApply(slug: string) {
  const root = document.querySelector<HTMLElement>('#visa-apply');
  if (!root) return;
  const steps = stepNodes(root);
  const done = root.querySelector<HTMLElement>('[data-done]');
  let index = 0;
  const show = (next: number) => {
    index = next;
    steps.forEach((step, i) => { step.hidden = i !== index; });
    const label = root.querySelector('[data-progress]');
    if (label) label.textContent = `Step ${index + 1} of ${steps.length}`;
  };
  const errorOf = () => steps[index].querySelector<HTMLElement>('[data-error]');
  root.querySelectorAll<HTMLButtonElement>('[data-next]').forEach((button) => {
    button.addEventListener('click', () => {
      const error = errorOf();
      if (error) error.textContent = '';
      if (index === 1) {
        const expiry = root.querySelector<HTMLInputElement>('[name="passportExpiry"]')?.value || '';
        const number = root.querySelector<HTMLInputElement>('[name="passportNumber"]')?.value || '';
        const depart = root.querySelector<HTMLInputElement>('[name="depart"]')?.value || '';
        const ret = root.querySelector<HTMLInputElement>('[name="ret"]')?.value || '';
        if (!/^[A-Za-z0-9]{6,12}$/.test(number.trim())) {
          if (error) error.textContent = 'Passport number should be 6 to 12 letters or digits.';
          return;
        }
        if (ret && depart && ret < depart) {
          if (error) error.textContent = 'Return is before departure.';
          return;
        }
        if (expiry && expiry < new Date().toISOString().slice(0, 10)) {
          if (error) error.textContent = 'Passport expiry is in the past.';
          return;
        }
      }
      if (index === 2) {
        const passport = root.querySelector<HTMLInputElement>('[name="passport"]')?.files?.[0];
        const photo = root.querySelector<HTMLInputElement>('[name="photo"]')?.files?.[0];
        if (!passport || !photo) {
          if (error) error.textContent = 'Add both files.';
          return;
        }
        if (passport.size > 5 * 1024 * 1024 || photo.size > 5 * 1024 * 1024) {
          if (error) error.textContent = 'Each file must be 5MB or smaller.';
          return;
        }
      }
      show(index + 1);
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-back]').forEach((button) => {
    button.addEventListener('click', () => show(Math.max(0, index - 1)));
  });
  root.querySelector('[data-submit]')?.addEventListener('click', async () => {
    const error = errorOf();
    if (error) error.textContent = '';
    if (!root.querySelector<HTMLInputElement>('[name="consent"]')?.checked) {
      if (error) error.textContent = 'Consent is required.';
      return;
    }
    const value = (name: string) => root.querySelector<HTMLInputElement>(`[name="${name}"]`)?.value || '';
    const turnstile = document.querySelector<HTMLTextAreaElement>('[name="cf-turnstile-response"]')?.value || '';
    const created = await fetch('/api/visa/apply', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({
        countrySlug: slug,
        fullName: value('fullName'),
        nationality: value('nationality'),
        passportNumber: value('passportNumber'),
        passportExpiry: value('passportExpiry'),
        depart: value('depart'),
        ret: value('ret'),
        purpose: root.querySelector<HTMLSelectElement>('[name="purpose"]')?.value,
        visaOption: root.querySelector<HTMLSelectElement>('[name="visaOption"]')?.value,
        email: value('email'),
        whatsapp: value('whatsapp'),
        consent: true,
        website: value('website'),
        turnstile,
      }),
    });
    const payload = await created.json() as { ok?: boolean; message?: string; ref?: string; secret?: string };
    if (!created.ok || !payload.ref || !payload.secret) {
      if (error) error.textContent = payload.message || 'Could not submit.';
      return;
    }
    const passport = root.querySelector<HTMLInputElement>('[name="passport"]')!.files![0];
    const photo = root.querySelector<HTMLInputElement>('[name="photo"]')!.files![0];
    for (const [kind, file] of [['passport', passport], ['photo', photo]] as const) {
      const uploaded = await fetch('/api/visa/upload', {
        method: 'POST',
        headers: {
          ...headers,
          'content-type': file.type || 'application/octet-stream',
          'x-visa-ref': payload.ref,
          'x-visa-secret': payload.secret,
          'x-visa-kind': kind,
          'x-visa-mime': file.type || 'application/octet-stream',
        },
        body: file,
      });
      if (!uploaded.ok) {
        const fail = await uploaded.json().catch(() => ({})) as { message?: string };
        if (error) error.textContent = fail.message || 'Upload failed.';
        return;
      }
    }
    const submitted = await fetch('/api/visa/submit', {
      method: 'POST',
      headers: { ...headers, 'content-type': 'application/json' },
      body: JSON.stringify({ ref: payload.ref, secret: payload.secret, consent: true }),
    });
    const finished = await submitted.json() as { ok?: boolean; message?: string; trackPath?: string };
    if (!submitted.ok || !finished.trackPath) {
      if (error) error.textContent = finished.message || 'Could not finish.';
      return;
    }
    steps.forEach((step) => { step.hidden = true; });
    if (done) done.hidden = false;
    const ref = done?.querySelector('[data-ref]');
    const track = done?.querySelector<HTMLAnchorElement>('[data-track]');
    if (ref) ref.textContent = payload.ref;
    if (track) track.href = finished.trackPath;
  });
  show(0);
}
