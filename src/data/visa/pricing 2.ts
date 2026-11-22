/**
 * Takeotrip's own assistance fee and statutory taxation (18% GST).
 * Government fees are shown transparently alongside our filing fee.
 */
export const visaPricing = {
  serviceFeeInr: 1999,
  gstRate: 0.18,
  gstInr: 360,
  totalServiceWithGst: 2359,
  retentionDays: 30,
};

export function getFeeBreakdown(govFeeInr: number = 0) {
  const serviceFee = visaPricing.serviceFeeInr;
  const gst = visaPricing.gstInr;
  const totalServiceFee = visaPricing.totalServiceWithGst;
  const totalPayable = govFeeInr + totalServiceFee;
  return {
    govFeeInr,
    serviceFee,
    gst,
    totalServiceFee,
    totalPayable,
  };
}

export const visaPayments = {
  /** Leave false until Razorpay or Stripe is configured. No checkout is built while this is false. */
  enabled: false,
  provider: 'razorpay' as 'razorpay' | 'stripe',
};
