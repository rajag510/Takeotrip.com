interface Env {
  SITE_URL: string;
  CRON_SECRET: string;
}

/**
 * Cloudflare Pages has no cron. This Worker calls the Pages site on a schedule.
 * 03:00 UTC purges expired visa files. 04:00 UTC sends due fare alerts.
 */
export default {
  async scheduled(controller: { cron: string }, env: Env, ctx: { waitUntil: (promise: Promise<unknown>) => void }) {
    const base = (env.SITE_URL || '').replace(/\/$/, '');
    const path = controller.cron.startsWith('0 3') ? '/api/visa/retain' : '/api/alerts-check';
    ctx.waitUntil(fetch(`${base}${path}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }));
  },
};
