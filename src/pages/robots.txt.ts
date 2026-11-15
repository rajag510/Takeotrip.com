import type { APIRoute } from 'astro';
import { siteOrigin } from '../lib/env';

export const GET: APIRoute = () => {
  const origin = siteOrigin();
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /visa/track\nDisallow: /visa/*/apply\n\nSitemap: ${origin}/sitemap.xml\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
