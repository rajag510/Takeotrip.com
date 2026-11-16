// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// Astro exposes env on import.meta.env. The API handlers and this dev
// middleware read process.env, so copy .env into the process once at startup.
const fileEnv = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');
for (const [key, value] of Object.entries(fileEnv)) {
  if (process.env[key] === undefined) process.env[key] = value;
}

const site = (process.env.SITE_URL || 'https://takeotrip.com').replace(/\/$/, '');

/**
 * Serves /api/* during `astro dev` through the same Web handler as Vercel and Cloudflare.
 * The token is read inside the handler and is never sent to the browser.
 */
function devApi() {
  return {
    name: 'takeotrip-dev-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';
        const pathOnly = (url.split('?')[0].replace(/\/$/, '') || '/');
        const gone = {
          '/guides/baggage-web-check-in': '/baggage',
          '/hi/flights/delhi-se-dubai': '/flights/delhi-to-dubai',
          '/hi/flights/delhi-se-goa': '/flights/delhi-to-goa',
          '/blog/delhi-se-goa-sasta-ticket': '/blog/cheapest-flights-delhi-to-goa',
          '/blog/thailand-visa-kaise-apply-kare': '/visa/thailand',
          '/tools/currency': '/currency-converter',
          '/tools/budget': '/trip-budget-calculator',
        };
        if (gone[pathOnly] || pathOnly.startsWith('/hi/flights/')) {
          res.statusCode = 301;
          res.setHeader('Location', gone[pathOnly] || '/flights');
          res.end();
          return;
        }
        if (pathOnly.startsWith('/visa/track/') && pathOnly !== '/visa/track') {
          const query = url.includes('?') ? url.slice(url.indexOf('?')) : '';
          req.url = `/visa/track${query}`;
          return next();
        }
        if (!url.startsWith('/api/')) return next();
        try {
          const chunks = [];
          if (req.method && req.method !== 'GET' && req.method !== 'HEAD') {
            for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
          }
          const headers = new Headers();
          for (const [key, value] of Object.entries(req.headers)) {
            if (value == null) continue;
            headers.set(key, Array.isArray(value) ? value.join(',') : String(value));
          }
          if (!headers.has('x-forwarded-for') && req.socket?.remoteAddress) {
            headers.set('x-forwarded-for', req.socket.remoteAddress);
          }
          const request = new Request(`http://${req.headers.host || '127.0.0.1'}${url}`, {
            method: req.method || 'GET',
            headers,
            body: chunks.length ? Buffer.concat(chunks) : undefined,
          });
          const mod = await server.ssrLoadModule('/src/lib/api.ts');
          const response = await mod.handleApi(request);
          res.statusCode = response.status;
          response.headers.forEach((value, key) => {
            if (key.toLowerCase() === 'set-cookie') return;
            res.setHeader(key, value);
          });
          const cookies = typeof response.headers.getSetCookie === 'function' ? response.headers.getSetCookie() : [];
          if (cookies.length) res.setHeader('set-cookie', cookies);
          const payload = Buffer.from(await response.arrayBuffer());
          res.end(payload);
        } catch (error) {
          console.error('[takeotrip] dev api failed', error);
          res.statusCode = 500;
          res.setHeader('content-type', 'application/json; charset=utf-8');
          res.end(JSON.stringify({ ok: false, error: 'server_error', message: 'The local fare API failed.' }));
        }
      });
    },
  };
}

export default defineConfig({
  site,
  trailingSlash: 'never',
  build: {
    inlineStylesheets: 'always',
  },
  vite: {
    plugins: [devApi()],
  },
});
