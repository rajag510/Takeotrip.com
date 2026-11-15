/**
 * Check every official URL stored in src/data/visa/countries.json.
 * 404 and 410 are broken. Bot blocks, timeouts, and TLS failures are "manual check"
 * so a known government URL is not deleted just because it refuses this runner.
 */
import { readFile, writeFile } from 'node:fs/promises';

const countries = JSON.parse(await readFile(new URL('../src/data/visa/countries.json', import.meta.url), 'utf8'));
const urls = new Map();
for (const country of countries) {
  for (const url of country.sourceUrls || []) urls.set(url, url);
  for (const portal of country.portals || []) urls.set(portal.url, portal.url);
}

const list = [...urls.keys()];
const timeoutMs = 20000;
const concurrency = 8;

async function check(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; TakeotripVisaLinkCheck/1.0; +https://takeotrip.com)',
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    const status = response.status;
    let verdict = 'ok';
    if (status === 404 || status === 410) verdict = 'broken';
    else if (status === 401 || status === 403 || status === 405 || status === 406 || status === 429 || status >= 500) verdict = 'manual-check';
    else if (status >= 400) verdict = 'manual-check';
    return { url, status, verdict };
  } catch (error) {
    const message = error.name === 'AbortError' ? 'timeout' : (error.cause?.code || error.message || 'error');
    return { url, status: null, verdict: 'manual-check', error: String(message).slice(0, 180) };
  } finally {
    clearTimeout(timer);
  }
}

const results = [];
let index = 0;
async function worker() {
  while (index < list.length) {
    const current = list[index];
    index += 1;
    const result = await check(current);
    results.push(result);
    console.log(`${result.verdict}\t${result.status ?? '-'}\t${result.url}${result.error ? `\t${result.error}` : ''}`);
  }
}
await Promise.all(Array.from({ length: concurrency }, worker));
results.sort((a, b) => a.url.localeCompare(b.url));
const summary = {
  checkedAt: new Date().toISOString(),
  total: results.length,
  ok: results.filter((item) => item.verdict === 'ok').length,
  broken: results.filter((item) => item.verdict === 'broken').map((item) => item.url),
  manualCheck: results.filter((item) => item.verdict === 'manual-check').map((item) => ({ url: item.url, status: item.status, error: item.error || null })),
};
await writeFile(new URL('../src/data/visa/link-check-report.json', import.meta.url), JSON.stringify({ summary, results }, null, 2));
console.log('\nTOTAL', summary.total, 'OK', summary.ok, 'BROKEN', summary.broken.length, 'MANUAL', summary.manualCheck.length);
if (summary.broken.length) process.exitCode = 1;
