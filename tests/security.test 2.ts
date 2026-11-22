import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { allowedOrigin } from '../src/lib/cors';
import { parseSearchQuery } from '../src/lib/handlers';
import { handleApi } from '../src/lib/api';
import { allow, clientIp, resetLimits } from '../src/lib/limit';
import { alertsReady, parseAlertDraft } from '../src/lib/alerts';
import { lowestByDay } from '../src/lib/calendar';
import { aviasalesDayUrl, hotelPartnerUrl } from '../src/lib/affiliate';
import { baggageCarriers, checkInCarriers, FACT_CHECKED } from '../src/data/airline-facts';
import { fromCities } from '../src/data/from-cities';
import { visaCountries } from '../src/lib/visa';
import { budgetInInr, nightsBetween, roomsFor, toCurrency } from '../src/lib/budget';
import { socialLinks, visibleSocials } from '../src/data/social';
import { buildStatusSearch } from '../src/lib/flight-status';
import { liveFlightStatus } from '../src/lib/flight-status-live';
import { FX_DISCLAIMER, TRACKED_VS_INR, aedInrPerUnit, convertAmount, formatIst, observations, parseEcbRows, percentChange, popularCards } from '../src/lib/fx';
import { dispatch } from '../src/lib/handlers';
import { mapStates, positionAccess } from '../src/lib/positions';
import { driveAllowed } from '../src/lib/seo';
import { inspectUpload } from '../src/lib/visa/files';

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(ts|astro|mjs|js)$/.test(name)) out.push(full);
  }
  return out;
}

test('client source does not name server secrets', () => {
  const banned = ['TRAVELPAYOUTS_TOKEN', 'SUPABASE_SERVICE_ROLE_KEY', 'VISA_ENCRYPTION_KEY', 'RESEND_API_KEY', 'ADMIN_PASSWORD_HASH', 'ADMIN_TOTP_SECRET', 'WHATSAPP_TOKEN', 'UPSTASH_REDIS_REST_TOKEN'];
  const roots = ['src/scripts', 'src/components', 'src/pages', 'src/layouts'];
  for (const root of roots) {
    for (const file of walk(root)) {
      if (file.endsWith('Base.astro')) continue;
      const text = readFileSync(file, 'utf8');
      for (const name of banned) assert.equal(text.includes(name), false, `${file} mentions ${name}`);
    }
  }
});

test('flight search rejects injection and impossible dates', () => {
  const badOrigin = parseSearchQuery(new URLSearchParams({ origin: "DEL' OR 1=1", destination: 'DXB', depart: '2026-12-01', return: '2026-12-05' }));
  assert.equal(badOrigin.ok, false);
  const url = parseSearchQuery(new URLSearchParams({ origin: 'https://evil.example', destination: 'DXB', depart: '2026-12-01', return: '2026-12-05' }));
  assert.equal(url.ok, false);
  const order = parseSearchQuery(new URLSearchParams({ origin: 'DEL', destination: 'DXB', depart: '2026-12-10', return: '2026-12-01' }));
  assert.equal(order.ok, false);
  const far = parseSearchQuery(new URLSearchParams({ origin: 'DEL', destination: 'DXB', depart: '2035-01-01', return: '2035-01-05' }));
  assert.equal(far.ok, false);
  const ok = parseSearchQuery(new URLSearchParams({ origin: 'DEL', destination: 'DXB', depart: '2026-12-01', return: '2026-12-08', extra: 'https://evil.example' }));
  assert.equal(ok.ok, true);
  if (ok.ok) assert.equal(ok.query.origin, 'DEL');
});

test('uploads reject executables and active PDFs', () => {
  assert.throws(() => inspectUpload(Buffer.from('MZ fake exe'), 'application/pdf', 'passport'));
  const active = Buffer.from('%PDF-1.4\n/JavaScript (alert(1))\n%%EOF');
  assert.throws(() => inspectUpload(active, 'application/pdf', 'passport'));
  const html = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff]), Buffer.from('<script>alert(1)</script>')]);
  assert.throws(() => inspectUpload(html, 'image/jpeg', 'photo'));
});

test('instance limiter returns retry-after and is not described as shared', async () => {
  delete process.env.UPSTASH_REDIS_REST_URL;
  resetLimits();
  const first = await allow('test-ip', 2, 60, 1_000);
  const second = await allow('test-ip', 2, 60, 1_100);
  const third = await allow('test-ip', 2, 60, 1_200);
  assert.equal(first.ok && second.ok, true);
  assert.equal(first.scope, 'instance');
  assert.equal(third.ok, false);
  if (!third.ok) assert.equal(third.retryAfter > 0, true);
});

test('CORS allows the apex and local dev, not an arbitrary site', () => {
  const previousVercel = process.env.VERCEL;
  const previousCf = process.env.CF_PAGES;
  const site = process.env.SITE_URL;
  process.env.SITE_URL = 'https://takeotrip.com';
  delete process.env.CORS_ALLOW_WWW;
  delete process.env.VERCEL;
  delete process.env.CF_PAGES;
  assert.equal(allowedOrigin('https://takeotrip.com'), 'https://takeotrip.com');
  assert.equal(allowedOrigin('https://www.takeotrip.com'), null);
  assert.equal(allowedOrigin('https://evil.example'), null);
  assert.equal(allowedOrigin('http://127.0.0.1:4177'), 'http://127.0.0.1:4177');
  assert.equal(allowedOrigin(undefined), null);
  process.env.VERCEL = '1';
  assert.equal(allowedOrigin('http://127.0.0.1:4177'), null);
  delete process.env.VERCEL;
  process.env.CF_PAGES = '1';
  assert.equal(allowedOrigin('http://127.0.0.1:4177'), null);
  if (previousVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = previousVercel;
  if (previousCf === undefined) delete process.env.CF_PAGES;
  else process.env.CF_PAGES = previousCf;
  if (site === undefined) delete process.env.SITE_URL;
  else process.env.SITE_URL = site;
});

test('hosted runtimes trust only the platform IP header', () => {
  const previousVercel = process.env.VERCEL;
  const previousCf = process.env.CF_PAGES;
  delete process.env.VERCEL;
  delete process.env.CF_PAGES;
  assert.equal(clientIp({ 'x-forwarded-for': '203.0.113.5, 10.0.0.1' }), '203.0.113.5');
  process.env.VERCEL = '1';
  assert.equal(clientIp({ 'x-real-ip': '203.0.113.9', 'x-forwarded-for': '1.2.3.4' }), '203.0.113.9');
  assert.equal(clientIp({ 'x-forwarded-for': '1.2.3.4' }), 'unknown');
  delete process.env.VERCEL;
  process.env.CF_PAGES = '1';
  assert.equal(clientIp({ 'cf-connecting-ip': '203.0.113.8', 'x-forwarded-for': '1.2.3.4' }), '203.0.113.8');
  assert.equal(clientIp({ 'x-forwarded-for': '1.2.3.4', 'x-real-ip': '203.0.113.9' }), 'unknown');
  if (previousVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = previousVercel;
  if (previousCf === undefined) delete process.env.CF_PAGES;
  else process.env.CF_PAGES = previousCf;
});

test('cron routes and host config stay off Netlify', async () => {
  const previous = process.env.CRON_SECRET;
  const previousVercel = process.env.VERCEL;
  const previousCf = process.env.CF_PAGES;
  delete process.env.CRON_SECRET;
  delete process.env.VERCEL;
  delete process.env.CF_PAGES;
  const retain = await handleApi(new Request('https://takeotrip.com/api/visa/retain', { method: 'POST' }));
  const rewritten = await handleApi(new Request('https://takeotrip.com/api?__takeotrip_path=visa/retain', { method: 'GET' }));
  const check = await handleApi(new Request('https://takeotrip.com/api/alerts-check'));
  assert.equal(retain.status, 401);
  assert.equal(rewritten.status, 401);
  assert.equal(check.status, 401);
  if (previous === undefined) delete process.env.CRON_SECRET;
  else process.env.CRON_SECRET = previous;
  if (previousVercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = previousVercel;
  if (previousCf === undefined) delete process.env.CF_PAGES;
  else process.env.CF_PAGES = previousCf;
  assert.equal(readFileSync('src/pages/robots.txt.ts', 'utf8').includes('/.netlify/'), false);
  assert.throws(() => readFileSync('netlify.toml', 'utf8'));
  const vercel = readFileSync('vercel.json', 'utf8');
  const headers = readFileSync('public/_headers', 'utf8');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert.equal(pkg.engines.node, '22.x');
  assert.equal(JSON.parse(vercel).functions['api/index.ts'].includeFiles, '{src/lib/**,src/data/visa/**}');
  assert.equal(vercel.includes('Content-Security-Policy'), true);
  assert.equal(headers.includes("default-src 'self'"), true);
  assert.equal(readFileSync('public/_redirects', 'utf8').includes('/tools/currency /currency-converter 301'), true);
  assert.equal(readFileSync('wrangler.toml', 'utf8').includes('pages_build_output_dir = "dist"'), true);
});

test('flight status URL builder matches each verified airline', () => {
  const today = '2026-11-11';
  const cases = [
    ['AI', 'AI101', 'https://www.airindia.com/in/en/manage/flight-status.html', false],
    ['6E', '6E2341', 'https://www.goindigo.in/check-flight-status.html', false],
    ['IX', 'IX2341', 'https://www.airindiaexpress.com/flight-status?flightCode=2341', true],
    ['QP', 'QP2341', 'https://www.akasaair.com/flight-status', false],
    ['SG', 'SG8161', 'https://www.spicejet.com/FlightStatus.aspx?flightNo=8161', true],
    ['AK', 'AK123', 'https://www.airasia.com/flightstatus/en/gb', false],
  ] as const;
  for (const [code, flight, href, fillsFlight] of cases) {
    const result = buildStatusSearch({ airline: '', flight, date: today, today });
    assert.equal(result.ok, true, code);
    if (!result.ok) continue;
    assert.equal(result.plan.link.code, code);
    assert.equal(result.plan.link.href, href);
    assert.equal(result.plan.link.fillsFlight, fillsFlight);
    assert.equal(result.plan.link.fillsDate, false);
    assert.equal(result.plan.live, null);
    assert.equal(new URL(result.plan.link.href).search.includes('date'), false);
  }
  const spaced = buildStatusSearch({ airline: 'QP', flight: '6e 2341', date: today, today });
  assert.equal(spaced.ok && spaced.plan.link.code, '6E');
  const digits = buildStatusSearch({ airline: 'QP', flight: '2341', date: today, today });
  assert.equal(digits.ok && digits.plan.link.href, 'https://www.akasaair.com/flight-status');
  const airIndiaEarly = buildStatusSearch({ airline: 'AI', flight: '101', date: '2026-11-08', today });
  assert.equal(airIndiaEarly.ok, false);
  const airIndiaEdge = buildStatusSearch({ airline: 'AI', flight: '101', date: '2026-11-09', today });
  assert.equal(airIndiaEdge.ok, true);
  const spiceLate = buildStatusSearch({ airline: 'SG', flight: '100', date: '2026-11-13', today });
  assert.equal(spiceLate.ok, false);
  const unknown = buildStatusSearch({ airline: '', flight: 'BA12', date: today, today });
  assert.equal(unknown.ok, false);
  if (!unknown.ok) assert.match(unknown.message, /No status request was sent/);
  assert.equal(buildStatusSearch({ airline: '', flight: '12', date: today, today }).ok, false);
  assert.equal(liveFlightStatus('AI101'), null);
  const liveSource = readFileSync(path.join('src/lib/flight-status-live.ts'), 'utf8');
  assert.equal(liveSource.includes('fetch('), false);
  assert.equal(liveSource.includes('aerodatabox.com'), false);
  const client = readFileSync(path.join('src/scripts/flight-status.ts'), 'utf8');
  assert.equal(client.includes('AERODATABOX_KEY'), false);
  assert.equal(client.includes('fetch('), false);
  assert.equal(client.includes('noreferrer'), false);
  assert.match(client, /noopener/);
});

test('ECB rows convert rupees and skip a missing previous rate', () => {
  const parsed = parseEcbRows([
    { date: '2026-11-09', base: 'INR', quote: 'USD', rate: 0.01 },
    { date: '2026-11-10', base: 'INR', quote: 'USD', rate: 0.02 },
    { date: '2026-11-10', base: 'EUR', quote: 'USD', rate: 1.1 },
    { date: '2026-11-10', base: 'INR', quote: 'AED', rate: 0 },
  ]);
  assert.equal(parsed.length, 2);
  const table = observations(parsed);
  assert.ok(table);
  if (!table) return;
  assert.equal(table.latest.date, '2026-11-10');
  assert.equal(table.previous?.date, '2026-11-09');
  assert.equal(convertAmount(100, 'INR', 'USD', table.latest.rates), 2);
  assert.equal(convertAmount(2, 'USD', 'INR', table.latest.rates), 100);
  assert.equal(percentChange(50, 100), -50);
  assert.equal(percentChange(50, null), null);
  assert.equal(observations([]), null);
  assert.equal(TRACKED_VS_INR.includes('AED'), true);
  assert.equal(TRACKED_VS_INR.includes('HKD'), false);
  assert.equal(aedInrPerUnit(91.825), 91.825 / 3.6725);
  const derived = popularCards({ date: '2026-11-10', rates: { USD: 0.01, EUR: 0.011 } }, null);
  const dirham = derived.find((card) => card.code === 'AED');
  assert.equal(dirham?.derived, true);
  assert.equal(dirham?.changePercent, null);
  assert.equal(dirham?.inrPerUnit, 100 / 3.6725);
  assert.equal(/live/i.test(FX_DISCLAIMER), false);
  assert.match(formatIst('2026-11-11T05:30:00.000Z'), /11:00/);
  assert.match(formatIst('2026-11-11T05:30:00.000Z'), /IST/);
});

test('social icons stay hidden until a real profile URL is set', () => {
  assert.equal(visibleSocials().length, 0);
  assert.equal(socialLinks.every((item) => item.href === ''), true);
  const shown = visibleSocials([{ name: 'Instagram', href: 'https://instagram.com/example' }, { name: 'X', href: '  ' }]);
  assert.equal(shown.length, 1);
  assert.equal(shown[0].name, 'Instagram');
});

test('trip budget uses nights and editable amounts, not a hidden buffer', () => {
  assert.equal(nightsBetween('2026-12-01', '2026-12-05'), 4);
  assert.equal(nightsBetween('2026-12-05', '2026-12-01'), null);
  assert.equal(roomsFor(3), 2);
  const total = budgetInInr({ farePerAdult: 1000, travellers: 2, nights: 4, hotelPerRoom: 100, foodPerPerson: 10, localPerPerson: 5, rooms: 2 });
  assert.equal(total, 2000 + 800 + 80 + 40);
  assert.equal(toCurrency(100, 'AED', { USD: 0.01 }), null);
  assert.equal(toCurrency(100, 'USD', { USD: 0.01 }), 1);
});

test('visa map does not guess a category without a source', () => {
  const indian = visaCountries.filter((country) => country.audience === 'indian-citizens');
  const live = indian.filter((country) => country.service === 'live').map((country) => country.slug).sort();
  assert.deepEqual(live, ['cambodia', 'indonesia', 'malaysia', 'philippines', 'thailand', 'united-arab-emirates', 'vietnam']);
  for (const country of indian) {
    if (country.category === 'unverified') continue;
    assert.ok(country.sourceUrls.length > 0, country.slug);
    assert.match(country.lastVerified, /^\d{4}-\d{2}-\d{2}$/);
  }
  assert.equal(indian.find((country) => country.slug === 'thailand')?.category, 'visa-free');
});

test('month calendar keeps the cheapest cached day and skips blanks', () => {
  const days = lowestByDay([
    { depart_date: '2026-12-02', value: 9000, number_of_changes: 1 },
    { depart_date: '2026-12-02', value: 7000, number_of_changes: 0 },
    { depart_date: 'bad', value: 1000 },
    { value: 1000 },
  ]);
  assert.equal(days.length, 1);
  assert.equal(days[0].price, 7000);
});

test('fare alerts refuse a bad route and stay off without Resend', async () => {
  const saved = {
    resend: process.env.RESEND_API_KEY,
    from: process.env.VISA_EMAIL_FROM,
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    token: process.env.TRAVELPAYOUTS_TOKEN,
  };
  delete process.env.RESEND_API_KEY;
  assert.equal(alertsReady(), false);
  const bad = parseAlertDraft({ email: 'not-an-email', origin: 'DEL', destination: 'DXB' });
  assert.equal(bad.ok, false);
  const honeypot = parseAlertDraft({ email: 'a@b.co', origin: 'DEL', destination: 'DXB', website: 'spam' });
  assert.equal(honeypot.ok, false);
  const closed = await dispatch('https://takeotrip.com/api/alerts', { method: 'POST', json: { email: 'a@b.co', origin: 'DEL', destination: 'DXB' } });
  assert.equal(closed.status, 503);
  for (const [name, value] of Object.entries({
    RESEND_API_KEY: saved.resend,
    VISA_EMAIL_FROM: saved.from,
    SUPABASE_URL: saved.url,
    SUPABASE_SERVICE_ROLE_KEY: saved.key,
    TRAVELPAYOUTS_TOKEN: saved.token,
  })) {
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
});

test('aircraft positions stay blocked without a commercial licence', async () => {
  const previous = process.env.OPENSKY_COMMERCIAL_OK;
  delete process.env.OPENSKY_COMMERCIAL_OK;
  assert.equal(positionAccess().allowed, false);
  const blocked = await dispatch('https://takeotrip.com/api/positions');
  assert.equal(blocked.status, 403);
  assert.equal(mapStates([['abc123', 'AI101', 'India', 1, 1, 77.1, 28.6, 1000, false]]).length, 1);
  assert.equal(mapStates([['abc123', 'AI101', 'India', 1, 1, null, null, 1000, false]]).length, 0);
  if (previous === undefined) delete process.env.OPENSKY_COMMERCIAL_OK;
  else process.env.OPENSKY_COMMERCIAL_OK = previous;
});

test('hotel handoff uses Booking.com and does not call Hotellook', async () => {
  const wrapped = hotelPartnerUrl({
    destination: 'Dubai',
    checkIn: '2026-12-01',
    checkOut: '2026-12-04',
    adults: 2,
    marker: '12345',
    subid: 'takeotrip-hotels',
  });
  const url = new URL(wrapped);
  assert.equal(url.hostname, 'tp.media');
  assert.equal(url.searchParams.get('marker'), '12345');
  assert.equal(url.searchParams.get('p'), '2076');
  const dest = new URL(url.searchParams.get('u') || '');
  assert.equal(dest.hostname, 'www.booking.com');
  assert.equal(dest.searchParams.get('ss'), 'Dubai');
  assert.equal(wrapped.includes('hotellook'), false);
  const plain = hotelPartnerUrl({
    destination: 'Goa',
    checkIn: '2026-12-01',
    checkOut: '2026-12-04',
    adults: 1,
    marker: ' ',
    subid: 'takeotrip-hotels',
  });
  assert.equal(new URL(plain).hostname, 'www.booking.com');
  const jump = await dispatch('https://takeotrip.com/api/hotels?destination=Dubai&checkIn=2026-12-01&checkOut=2026-12-04&adults=2&subid=takeotrip-hotels');
  assert.equal(jump.status, 302);
  const location = String(jump.headers.location);
  assert.equal(location.includes('hotellook'), false);
  assert.equal(location.includes('booking.com'), true);
});

test('city fares and the calendar do not invent prices without a token', async () => {
  const previous = process.env.TRAVELPAYOUTS_TOKEN;
  delete process.env.TRAVELPAYOUTS_TOKEN;
  const city = await dispatch('https://takeotrip.com/api/city-fares?origin=DEL');
  assert.equal(city.status, 200);
  const payload = city.body as { destinations: unknown[]; disclaimer: string };
  assert.deepEqual(payload.destinations, []);
  assert.match(payload.disclaimer, /not live/);
  const calendar = await dispatch('https://takeotrip.com/api/calendar?origin=DEL&destination=DXB&month=2026-12');
  assert.equal(calendar.status, 503);
  const dated = lowestByDay([{ departure_at: '2026-12-03T10:00:00', price: 5400 }]);
  assert.equal(dated.length, 1);
  assert.equal(dated[0].price, 5400);
  const href = aviasalesDayUrl({ origin: 'DEL', destination: 'DXB', depart: '2026-12-03', marker: '99', subid: 'takeotrip-calendar' });
  assert.equal(new URL(href).searchParams.get('marker'), '99');
  assert.equal(href.includes('aviasales.com'), true);
  if (previous === undefined) delete process.env.TRAVELPAYOUTS_TOKEN;
  else process.env.TRAVELPAYOUTS_TOKEN = previous;
});

test('airline notes cite an official page and city pages stay free of sample fares', () => {
  assert.equal(FACT_CHECKED, '16 November 2026');
  for (const item of [...baggageCarriers, ...checkInCarriers]) {
    assert.match(item.name, /\S/);
    if ('sourceUrl' in item) assert.match(item.sourceUrl, /^https:\/\//);
    if ('webCheckInUrl' in item) assert.match(item.webCheckInUrl, /^https:\/\//);
  }
  assert.equal(fromCities.length, 10);
  const base = readFileSync('src/layouts/Base.astro', 'utf8');
  assert.equal(base.includes("script.src = 'https://tpembars.com/Mzc3NjYy.js?t=377662';"), true);
  assert.equal(readFileSync('src/pages/sitemap.xml.ts', 'utf8').includes('artifacts/'), false);
});

test('old /blog URLs are removed instead of redirected', () => {
  const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const blogRedirects = vercel.redirects.filter((item) => item.source === '/blog' || item.source.startsWith('/blog/'));
  assert.deepEqual(blogRedirects, []);
  const cf = readFileSync('public/_redirects', 'utf8');
  assert.equal(cf.includes('/blog'), false);
  const dev = readFileSync('astro.config.mjs', 'utf8');
  assert.equal(dev.includes("'/blog'"), false);
  assert.equal(dev.includes('/blog/'), false);
  assert.equal(readFileSync('src/pages/sitemap.xml.ts', 'utf8').includes("'/blog'"), false);
  assert.equal(readFileSync('public/admin/config.yml', 'utf8').includes('preview_path: "traveljournal/{{slug}}"'), true);
});

test('Drive stays off admin, apply, and track routes', () => {
  assert.equal(driveAllowed('/'), true);
  assert.equal(driveAllowed('/visa/thailand'), true);
  assert.equal(driveAllowed('/admin'), false);
  assert.equal(driveAllowed('/admin/visa'), false);
  assert.equal(driveAllowed('/visa/thailand/apply'), false);
  assert.equal(driveAllowed('/visa/track'), false);
  assert.equal(driveAllowed('/visa/track/VT-1'), false);
  assert.equal(driveAllowed('/', false), false);
});
