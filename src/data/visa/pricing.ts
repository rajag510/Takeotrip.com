/**
 * Takeotrip's own assistance fee. This is not a government charge.
 * Set serviceFeeInr to 0 to hide it until you choose a price.
 * Government fees are shown only when the country record has an official figure.
 */
export const visaPricing = {
  serviceFeeInr: 1999,
  retentionDays: 30,
};

export const visaPayments = {
  /** Leave false until Razorpay or Stripe is configured. No checkout is built while this is false. */
  enabled: false,
  provider: 'razorpay' as 'razorpay' | 'stripe',
};
