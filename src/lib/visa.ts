import countries from '../data/visa/countries.json' with { type: 'json' };
import { launchCountries } from '../data/visa/launch.js';

export type VisaCategory = 'visa-free' | 'visa-on-arrival' | 'e-visa' | 'visa-required' | 'conditional' | 'unverified';

export type VisaTypeOption = {
  name: string;
  detail: string;
  stay?: string;
  /** True only when a visa must be filed. Visa-free stays and arrival cards stay false. */
  needsApplication?: boolean;
  fee?: string;
};

export type VisaCountry = {
  slug: string;
  name: string;
  iso2: string;
  region: string;
  flag: string;
  audience: 'indian-citizens' | 'foreign-visitors-to-india';
  category: VisaCategory;
  categoryNote: string | null;
  summary: string[];
  visaTypes: VisaTypeOption[];
  documents: string[];
  processingTime: string | null;
  fees: { text: string; currencyNote: string } | null;
  steps: string[];
  portals: { label: string; url: string }[];
  sourceUrls: string[];
  lastVerified: string;
  detailLevel: 'researched' | 'official-link-only';
  conflicts: string | null;
  /** Live filing is limited to the seven launch countries. Everyone else is coming soon. */
  service?: 'live' | 'soon';
};

const launchBySlug = new Map(launchCountries.map((country) => [country.slug, country]));

export const visaCountries: VisaCountry[] = (countries as VisaCountry[]).map((country) => {
  const launch = launchBySlug.get(country.slug);
  if (launch) return launch;
  return { ...country, service: country.audience === 'indian-citizens' ? 'soon' : undefined };
});

export function applicationOptions(country: VisaCountry): VisaTypeOption[] {
  return country.visaTypes.filter((item) => item.needsApplication);
}

export const categoryLabel: Record<VisaCategory, string> = {
  'visa-free': 'Visa-free',
  'visa-on-arrival': 'Visa on arrival',
  'e-visa': 'e-Visa',
  'visa-required': 'Visa required',
  conditional: 'Conditional',
  unverified: 'Verify with official source',
};

export function visaBySlug(slug: string): VisaCountry | undefined {
  return visaCountries.find((country) => country.slug === slug);
}

export const visaRegions = [...new Set(visaCountries.map((country) => country.region))].sort();
