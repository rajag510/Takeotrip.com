/**
 * First-Party Visitor Telemetry Tracker.
 * Runs silently in the background, tracks pageviews, searches, and affiliate handoffs.
 */

function detectDevice(): 'Mobile' | 'Desktop' | 'Tablet' {
  if (typeof navigator === 'undefined') return 'Desktop';
  const ua = navigator.userAgent;
  if (/(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk)/i.test(ua)) return 'Tablet';
  if (/Android|iPhone|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return 'Mobile';
  return 'Desktop';
}

function detectBrowser(): string {
  if (typeof navigator === 'undefined') return 'Browser';
  const ua = navigator.userAgent;
  const isMobile = detectDevice() !== 'Desktop';
  let b = 'Browser';
  if (ua.includes('Firefox')) b = 'Firefox';
  else if (ua.includes('Edg/')) b = 'Edge';
  else if (ua.includes('Chrome')) b = 'Chrome';
  else if (ua.includes('Safari')) b = 'Safari';
  return isMobile ? `${b} Mobile` : b;
}

export function sendTrackingEvent(data: Record<string, unknown>) {
  try {
    const payload = {
      path: window.location.pathname,
      title: document.title,
      referrer: document.referrer || 'Direct',
      device: detectDevice(),
      browser: detectBrowser(),
      ...data,
    };

    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track', blob);
    } else {
      fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    }
  } catch {}
}

export function bootTracker() {
  if (typeof window === 'undefined') return;

  // 1. Send pageview
  sendTrackingEvent({ type: 'pageview' });

  // 2. Track outbound affiliate clicks
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest<HTMLAnchorElement>('a');
    if (!anchor || !anchor.href) return;

    const href = anchor.href;
    if (href.includes('aviasales.com') || href.includes('/book/')) {
      sendTrackingEvent({
        type: 'affiliate_click',
        partner: 'Aviasales',
        details: `Flight handoff clicked from ${window.location.pathname}`,
      });
    } else if (href.includes('booking.com') || href.includes('/api/hotels')) {
      sendTrackingEvent({
        type: 'affiliate_click',
        partner: 'Booking.com',
        details: `Hotel handoff clicked from ${window.location.pathname}`,
      });
    } else if (href.includes('atlys.com')) {
      sendTrackingEvent({
        type: 'affiliate_click',
        partner: 'Atlys',
        details: `Visa handoff clicked from ${window.location.pathname}`,
      });
    }
  }, { passive: true });

  // 3. Track search submissions
  document.addEventListener('submit', (e) => {
    const form = e.target as HTMLFormElement | null;
    if (!form) return;

    if (form.matches('[data-flight-search-form]') || form.action?.includes('/flights') || form.action?.includes('/search')) {
      const origin = form.querySelector<HTMLInputElement>('input[name="origin"]')?.value;
      const destination = form.querySelector<HTMLInputElement>('input[name="destination"]')?.value;
      if (origin && destination) {
        sendTrackingEvent({
          type: 'search',
          origin: origin.toUpperCase(),
          destination: destination.toUpperCase(),
          details: `Flight search: ${origin.toUpperCase()} → ${destination.toUpperCase()}`,
        });
        try {
          const depart = form.querySelector<HTMLInputElement>('input[name="depart"]')?.value || '';
          const trip = form.querySelector<HTMLInputElement>('input[name="trip"]')?.value || 'round';
          localStorage.setItem('tot_recent_search', JSON.stringify({
            origin: origin.toUpperCase(),
            destination: destination.toUpperCase(),
            depart,
            trip,
            timestamp: Date.now(),
          }));
        } catch {}
      }
    } else if (form.matches('form[name="holiday-enquiry"]')) {
      const dest = form.querySelector<HTMLInputElement>('input[name="city"]')?.value || 'Holiday';
      sendTrackingEvent({
        type: 'enquiry',
        details: `Holiday enquiry submitted for ${dest}`,
      });
    }
  }, { passive: true });
}
