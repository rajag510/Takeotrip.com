import { writeFile } from 'node:fs/promises';
import path from 'node:path';

/**
 * One source for host headers, CSP, and redirects.
 * Writes vercel.json, public/_headers, and public/_redirects.
 * Vercel is the default host. Cloudflare Pages reads the public files from dist.
 */

const publicCsp = "default-src 'self'; img-src 'self' data: https://pics.avs.io https://tpembars.com https://tpwdgt.com https://tpo.gg https://tpemb.com https://tp.media https://www.booking.com https://booking.com https://getrentacar.com https://images.unsplash.com https://static.wixstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://tpwdgt.com; script-src 'self' 'unsafe-inline' https://tpembars.com https://tpwdgt.com https://tpo.gg https://tpemb.com; connect-src 'self' https://tpembars.com https://tpwdgt.com https://tpo.gg https://tpemb.com https://tp.media https://www.booking.com https://booking.com https://getrentacar.com https://api.open-meteo.com https://geocoding-api.open-meteo.com; font-src 'self' data: https://fonts.gstatic.com; frame-src https://tpembars.com https://tpwdgt.com https://tp.media https://www.booking.com https://booking.com https://getrentacar.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const adminCsp = "default-src 'self' https://unpkg.com; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://unpkg.com https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https://unpkg.com; connect-src 'self' https:; font-src 'self' data: https: https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const trackCsp = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self' data: https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
const applyCsp = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; connect-src 'self' https://challenges.cloudflare.com; font-src 'self' data: https://fonts.gstatic.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";

const security = [
  ['X-Frame-Options', 'DENY'],
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Strict-Transport-Security', 'max-age=15552000'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=()'],
];

const groups = [
  {
    cloudflare: '/*',
    vercel: '/(.*)',
    headers: [...security, ['Content-Security-Policy', publicCsp]],
  },
  {
    cloudflare: '/admin/*',
    vercel: '/admin/(.*)',
    headers: [['X-Robots-Tag', 'noindex'], ['Content-Security-Policy', adminCsp]],
  },
  {
    cloudflare: '/visa/track',
    vercel: '/visa/track',
    headers: [['X-Robots-Tag', 'noindex'], ['Content-Security-Policy', trackCsp]],
  },
  {
    cloudflare: '/visa/track/*',
    vercel: '/visa/track/(.*)',
    headers: [['X-Robots-Tag', 'noindex'], ['Content-Security-Policy', trackCsp]],
  },
  {
    cloudflare: '/visa/*/apply',
    vercel: '/visa/([^/]+)/apply',
    headers: [['X-Robots-Tag', 'noindex'], ['Content-Security-Policy', applyCsp]],
  },
  {
    cloudflare: '/brand/*',
    vercel: '/brand/(.*)',
    headers: [['Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400']],
  },
  {
    cloudflare: '/images/*',
    vercel: '/images/(.*)',
    headers: [['Cache-Control', 'public, max-age=31536000, immutable']],
  },
  {
    cloudflare: '/_astro/*',
    vercel: '/_astro/(.*)',
    headers: [['Cache-Control', 'public, max-age=31536000, immutable']],
  },
  {
    cloudflare: '/og.png',
    vercel: '/og.png',
    headers: [['Cache-Control', 'public, max-age=604800']],
  },
];

const redirects = [
  ['/guides/baggage-web-check-in', '/baggage', 301],
  ['/guides/baggage-web-check-in/', '/baggage', 301],
  ['/tools/currency', '/currency-converter', 301],
  ['/tools/currency/', '/currency-converter', 301],
  ['/tools/budget', '/trip-budget-calculator', 301],
  ['/tools/budget/', '/trip-budget-calculator', 301],
  ['/hi/flights/delhi-se-dubai', '/flights/delhi-to-dubai', 301],
  ['/hi/flights/delhi-se-goa', '/flights/delhi-to-goa', 301],
  ['/blog/delhi-se-goa-sasta-ticket', '/blog/cheapest-flights-delhi-to-goa', 301],
  ['/blog/thailand-visa-kaise-apply-kare', '/visa/thailand', 301],
  ['/favicon.ico', '/brand/favicon.ico', 200],
  ['/hi/flights/*', '/flights', 301],
  ['/visa/track/*', '/visa/track', 200],
];

function vercelSource(pattern) {
  if (pattern === '/hi/flights/*') return '/hi/flights/:path*';
  if (pattern === '/visa/track/*') return '/visa/track/:path*';
  return pattern;
}

function cloudflareRule(pattern, target, status) {
  return `${pattern} ${target} ${status}`;
}

const permanent = redirects.filter((item) => item[2] === 301);
const proxied = redirects.filter((item) => item[2] === 200);

const vercel = {
  redirects: permanent.map(([source, destination]) => ({
    source: vercelSource(source),
    destination,
    permanent: true,
  })),
  rewrites: [
    ...proxied.map(([source, destination]) => ({ source: vercelSource(source), destination })),
    { source: '/api/:path*', destination: '/api?__takeotrip_path=:path*' },
  ],
  headers: groups.map((group) => ({
    source: group.vercel,
    headers: group.headers.map(([key, value]) => ({ key, value })),
  })),
  crons: [
    { path: '/api/visa/retain', schedule: '0 3 * * *' },
    { path: '/api/alerts-check', schedule: '0 4 * * *' },
  ],
  // Node is selected by package.json engines.node (22.x). This runtime field is a
  // builder version, not a Node version, so it is not set here.
  // includeFiles copies the handler sources in if file tracing misses one.
  functions: {
    'api/index.ts': {
      includeFiles: '{src/lib/**,src/data/visa/**}',
    },
  },
};

const headersFile = `${groups.map((group) => {
  const lines = group.headers.map(([key, value]) => `  ${key}: ${value}`);
  return `${group.cloudflare}\n${lines.join('\n')}`;
}).join('\n\n')}\n`;

const redirectsFile = `${redirects.map(([source, target, status]) => cloudflareRule(source, target, status)).join('\n')}\n`;

const root = process.cwd();
await writeFile(path.join(root, 'vercel.json'), `${JSON.stringify(vercel, null, 2)}\n`);
await writeFile(path.join(root, 'public', '_headers'), headersFile);
await writeFile(path.join(root, 'public', '_redirects'), redirectsFile);
console.log('Wrote vercel.json, public/_headers, and public/_redirects.');
