export function bootUi() {
  const button = document.querySelector<HTMLButtonElement>('.nav-toggle');
  const nav = document.querySelector<HTMLElement>('#site-nav');
  if (button && nav) {
    button.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      button.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  const newsForm = document.querySelector<HTMLFormElement>('.footer-newsletter-form');
  if (newsForm) {
    newsForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const emailInput = newsForm.querySelector<HTMLInputElement>('input[type="email"]');
      const submitBtn = newsForm.querySelector<HTMLButtonElement>('.newsletter-submit-btn');
      if (!emailInput || !emailInput.value) return;
      const email = emailInput.value.trim();
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Subscribing...';
      }
      try {
        await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ email, source: 'Footer Newsletter' }),
        });
        if (submitBtn) submitBtn.textContent = '✓ Subscribed!';
        emailInput.value = '';
        setTimeout(() => {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Join Updates';
          }
        }, 3000);
      } catch {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Join Updates';
        }
      }
    });
  }
}
