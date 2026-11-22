/**
 * Owner-editable copy. Claims, contact lines, and payment marks live here
 * so they are not hardcoded through the templates.
 *
 * Contact email and phone are placeholders. They render as plain text until
 * `contact.placeholder` is set to false after real details are filled in.
 *
 * Trust badges default to wording that is true for an affiliate search site.
 * Flip `enabled` on "Best Price Guarantee" or "24/7 Support" only if Takeotrip
 * actually offers that. See README.
 */

export const contact = {
  placeholder: true,
  email: 'hello@takeotrip.com',
  phone: '+91 00000 00000',
};

export const trustBadges = [
  {
    enabled: true,
    title: 'Compare top fares',
    text: 'Recent cached prices from Aviasales. Not a lowest-price guarantee.',
  },
  {
    enabled: true,
    title: 'Secure booking with trusted partners',
    text: 'You pay on Aviasales or the airline. Takeotrip does not take the payment.',
  },
  {
    enabled: true,
    title: 'Support',
    text: 'Send a question through the forms on this site. This is not a 24/7 desk unless you enable that claim.',
  },
  {
    enabled: true,
    title: 'Flexible options',
    text: 'Changes and refunds follow the fare rules of the airline you book.',
  },
  {
    enabled: false,
    title: 'Best Price Guarantee',
    text: 'Enable only if Takeotrip truly guarantees the lowest price.',
  },
  {
    enabled: false,
    title: '24/7 Support',
    text: 'Enable only if someone answers day and night.',
  },
];

export const features = [
  {
    title: 'Best flight deals',
    text: 'Cached fares for routes people actually search.',
    href: '/flights',
  },
  {
    title: 'Handpicked hotels',
    text: 'Hotel search opens on Booking.com. We do not hold hotel inventory.',
    href: '/#search',
  },
  {
    title: 'Amazing holidays',
    text: 'Tell us the trip. Package sales are not live on this site yet.',
    href: '/holidays',
  },
  {
    title: 'Visa assistance',
    text: 'Sourced notes for Indian passports. Apply on Takeotrip and we file with the official channel.',
    href: '/visa',
  },
  {
    title: 'Travel insurance',
    text: 'An enquiry, not a policy. We do not underwrite insurance.',
    href: '/insurance',
  },
];

/** Neutral list. Takeotrip has no direct partnership with these brands. */
export const fareBrands = {
  heading: 'Compare fares from airlines including',
  note: 'Names are trademarks of their owners. Takeotrip is not their partner.',
  airlines: [
    { name: 'Emirates', code: 'EK' },
    { name: 'Qatar Airways', code: 'QR' },
    { name: 'Singapore Airlines', code: 'SQ' },
    { name: 'Turkish Airlines', code: 'TK' },
    { name: 'Air India', code: 'AI' },
  ],
  agencies: ['Booking.com', 'Agoda', 'Expedia'],
};

/**
 * Takeotrip does not charge the traveler. Payment marks stay hidden until
 * `enabled` is true, and even then the label must stay honest.
 */
export const payments = {
  enabled: false,
  label: 'Partners accept',
  marks: ['Visa', 'Mastercard', 'Amex', 'PayPal', 'Stripe'],
};

export const photos = {
  hero: {
    alt: 'Whitewashed Santorini houses and blue domes above the Aegean Sea',
    widths: [768, 1280, 1920],
    width: 1920,
    height: 1080,
    credit: 'Tânia Mousinho',
  },
  dubai: {
    alt: 'Dubai skyline at dusk with the Burj Khalifa at the centre',
    widths: [640, 960],
    width: 960,
    height: 640,
  },
  london: {
    alt: 'Big Ben and the Palace of Westminster beside the Thames at sunset',
    widths: [640, 960],
    width: 960,
    height: 640,
  },
  newyork: {
    alt: 'The Statue of Liberty seen across the water through a ferry window',
    widths: [640, 960],
    width: 960,
    height: 640,
  },
  singapore: {
    alt: 'Marina Bay Sands and the ArtScience Museum across the water in Singapore',
    widths: [640, 960],
    width: 960,
    height: 640,
  },
  corporate: {
    alt: 'Clouds and an airplane wing seen from a passenger window',
    widths: [640, 1100],
    width: 1100,
    height: 825,
    credit: 'Daniel Frese',
  },
} as const;
