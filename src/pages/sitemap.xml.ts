import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { routes } from '../data/routes';
import { fromCities } from '../data/from-cities';
import { visaCountries } from '../lib/visa';
import { siteOrigin } from '../lib/env';
import { journalBase, journalGroups, journalPostPath } from '../lib/journal';

const visaChecklists = ['united-arab-emirates', 'thailand', 'cambodia', 'vietnam', 'indonesia', 'malaysia', 'philippines'];

export const GET: APIRoute = async () => {
  const origin = siteOrigin();
  const posts = await getCollection('blog');
  const lastmod = '2026-11-16';
  const urls = [
    '',
    '/flights',
    '/flights/dates',
    '/baggage',
    '/check-in',
    '/weekend-trips',
    '/tools',
    '/tools/packing-checklist',
    '/tools/visa-checklist',
    ...visaChecklists.map((slug) => `/tools/visa-checklist/${slug}`),
    ...fromCities.map((city) => `/flights/from/${city.slug}`),
    '/flight-status',
    '/currency-converter',
    '/visa-map',
    '/trip-budget-calculator',
    '/deals',
    '/flights/cheap-flights-from-delhi',
    '/flights/cheap-flights-from-mumbai',
    '/flights/cheap-flights-from-bangalore',
    '/hotels',
    '/esim',
    '/hotels/dubai',
    '/hotels/bangkok',
    '/hotels/singapore',
    '/hotels/bali',
    journalBase,
    journalGroups.news.path,
    journalGroups.guides.path,
    journalGroups.tips.path,
    '/about',
    '/privacy',
    '/terms',
    '/disclosure',
    '/resources',
    '/visa',
    ...visaCountries.map((country) => `/visa/${country.slug}`),
    '/insurance',
    '/holidays',
    '/holidays/thailand-tour-package',
    '/holidays/dubai-holiday-package',
    '/tracker',
    '/corporate',
    ...routes.map((route) => `/flights/${route.slug}`),
  ];
  const dated = [
    ...urls.map((path) => ({ path, lastmod })),
    ...posts.filter((post) => !post.data.draft).map((post) => ({
      path: journalPostPath(post.id),
      lastmod: (post.data.updatedDate || post.data.pubDate).toISOString().slice(0, 10),
    })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${dated.map((item) => `  <url><loc>${origin}${item.path}</loc><lastmod>${item.lastmod}</lastmod></url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
