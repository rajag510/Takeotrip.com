import { handleApi } from '../../src/lib/api.js';

interface PagesContext {
  request: Request;
}

/** Cloudflare Pages catch-all. The request URL is the visitor path, including /api/visa/*. */
export function onRequest(context: PagesContext): Promise<Response> {
  return handleApi(context.request);
}
