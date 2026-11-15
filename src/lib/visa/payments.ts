import { visaPayments } from '../../data/visa/pricing.js';

/**
 * Payment hook. Disabled unless visaPayments.enabled is true in config.
 * Razorpay or Stripe can be wired here later. The apply form does not call this.
 */
export function visaPaymentHook(): { enabled: false } | { enabled: true; provider: 'razorpay' | 'stripe' } {
  if (!visaPayments.enabled) return { enabled: false };
  return { enabled: true, provider: visaPayments.provider };
}
