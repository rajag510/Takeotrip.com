/** Final <title> and meta description limits. The build check enforces the same numbers. */
export const TITLE_LIMIT = 60;
/** Strictly under 160 characters. */
export const DESCRIPTION_LIMIT = 159;

/** One primary keyword per public URL. Secondaries are for copy, not a second title. */
export type KeywordTarget = {
  path: string;
  primary: string;
  secondary: string[];
};

export function brandTitle(stem: string): string {
  const branded = stem.includes('Takeotrip') ? stem.trim() : `${stem.trim()} | Takeotrip.com`;
  if (branded.length <= TITLE_LIMIT) return branded;
  const shorter = `${stem.trim()} | Takeotrip`;
  if (!stem.includes('Takeotrip') && shorter.length <= TITLE_LIMIT) return shorter;
  throw new Error(`SEO title is ${branded.length} characters (max ${TITLE_LIMIT}): ${branded}`);
}

const CRUMB_LABELS: Record<string, string> = {
  flights: 'Flights',
  hotels: 'Hotels',
  holidays: 'Holidays',
  visa: 'Visa',
  blog: 'Travel Journal',
  traveljournal: 'Travel Journal',
  about: 'About',
  privacy: 'Privacy',
  terms: 'Terms',
  disclosure: 'Affiliate disclosure',
  resources: 'Content guide',
  tools: 'Tools',
  budget: 'Trip budget',
  currency: 'Currency converter',
  insurance: 'Travel insurance',
  tracker: 'Flight tracker',
  corporate: 'Corporate travel',
  search: 'Search',
  admin: 'Admin',
  apply: 'Apply',
  track: 'Status',
};

/** Inner-page crumbs from the path and title. Query strings are ignored, so tracking secrets never enter schema. */
/** Travelpayouts Drive is public-pages only. Admin, apply, and the tracker never load it. */
export function driveAllowed(path: string, enabled = true): boolean {
  const clean = path.split('?')[0];
  const sensitive = clean === '/admin' || clean.startsWith('/admin/') || clean === '/visa/track' || clean.startsWith('/visa/track/') || /^\/visa\/[^/]+\/apply$/.test(clean);
  return enabled && !sensitive;
}

export function breadcrumbList(path: string, origin: string, pageTitle: string) {
  const clean = path.split('?')[0].replace(/\/$/, '') || '/';
  if (clean === '/') return null;
  const parts = clean.split('/').filter(Boolean);
  const current = pageTitle.replace(/\s+\|\s+Takeotrip(\.com)?$/, '').trim();
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: origin }];
  let acc = '';
  parts.forEach((part, index) => {
    acc += `/${part}`;
    const last = index === parts.length - 1;
    const name = last
      ? current
      : CRUMB_LABELS[part] || part.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
    items.push({ '@type': 'ListItem', position: index + 2, name, item: `${origin}${acc}` });
  });
  return { '@type': 'BreadcrumbList', itemListElement: items };
}

export function metaDescription(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) throw new Error('SEO description is empty');
  if (clean.length > DESCRIPTION_LIMIT) {
    throw new Error(`SEO description is ${clean.length} characters (max ${DESCRIPTION_LIMIT}): ${clean}`);
  }
  return clean;
}

/** Launch-country primaries. Every other Indian-passport page uses "{Country} visa for Indians". */
export const visaPrimaries: Record<string, string> = {
  thailand: 'Thailand visa from India',
  'united-arab-emirates': 'UAE visa requirements India',
  cambodia: 'Cambodia visa India',
  vietnam: 'Vietnam visa India',
  indonesia: 'Indonesia visa India',
  malaysia: 'Malaysia visa India',
  philippines: 'Philippines visa India',
};

const launchDescriptions: Record<string, string> = {
  thailand: 'Thailand visa from India: 30-day tourism needs no filing from 15 Sep 2026. A longer stay uses the e-visa. Takeotrip files only when a visa is required.',
  'united-arab-emirates': 'UAE visa requirements for Indian passports. Most people need a visa before travel. Visa on arrival only with another listed visa or residence.',
  cambodia: 'Cambodia visa for Indians: e-visa or visa on arrival, not visa-free. Takeotrip can file the e-visa. Verify the official fee before you pay.',
  vietnam: 'Vietnam visa for Indians is an e-visa, up to 90 days. Single entry is about USD 25 and multiple entry about USD 50. Confirm the current official fee.',
  indonesia: 'Indonesia visa for Indians is a visa on arrival, not visa-free. Takeotrip files the e-VOA. The airport counter is the same visa if you prefer to pay there.',
  malaysia: 'Malaysia visa for Indians: visa-free until 31 Dec 2026 for up to 30 days. A longer stay needs an e-visa. Complete the Malaysia Digital Arrival Card.',
  philippines: 'Philippines visa for Indians: 14 days tourism is visa-free. A longer stay or a non-tourist trip needs an e-visa. Confirm business trips on the DFA note.',
};

export function visaStem(name: string, slug: string): string {
  if (visaPrimaries[slug]) return visaPrimaries[slug];
  const full = `${name} visa for Indians`;
  if (`${full} | Takeotrip.com`.length <= TITLE_LIMIT) return full;
  const mid = `${name} visa India`;
  if (`${mid} | Takeotrip.com`.length <= TITLE_LIMIT) return mid;
  return `${name} visa`;
}

export function visaPageSeo(input: { name: string; slug: string; audience: string; lastVerified: string }) {
  if (input.audience !== 'indian-citizens') {
    const h1 = 'India visa for foreigners';
    return {
      title: brandTitle(h1),
      description: metaDescription('India visa for foreign visitors. Use the official India portal linked on this page. Takeotrip does not file this visa.'),
      h1,
    };
  }
  const h1 = visaStem(input.name, input.slug);
  const description = launchDescriptions[input.slug]
    || `${h1}. Sourced notes for Indian passports, checked ${input.lastVerified}. Confirm the official site before you book.`;
  return { title: brandTitle(h1), description: metaDescription(description), h1 };
}

export function visaApplySeo(name: string) {
  const h1 = `Apply for a ${name} visa`;
  const stem = `Apply ${name} visa`;
  return {
    title: brandTitle(stem),
    description: metaDescription(`File a ${name} visa on Takeotrip. We submit it through the official channel. This page is not indexed.`),
    h1,
  };
}
