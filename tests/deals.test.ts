import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dealFaqs } from '../src/lib/faq.ts';
import { dispatch } from '../src/lib/handlers.ts';
import {
  acceptLiveOffer,
  cardFromOffer,
  dealSearchHref,
  istDay,
  upcomingWeekends,
  weekendQueries,
} from '../src/lib/deals.ts';
import { cachedCityFares } from '../src/lib/flight-search.ts';
import type { FlightOffer } from '../src/lib/types.ts';

const offer: FlightOffer = {
  id: '6E-1',
  origin: 'DEL',
  destination: 'GOI',
  airline: '6E',
  airlineName: 'IndiGo',
  departureAt: '2026-11-13T06:00:00+05:30',
  returnAt: '2026-11-15T20:00:00+05:30',
  price: 4820,
  currency: 'INR',
  bookUrl: 'https://www.aviasales.com/search/DEL1311GOI15111?marker=999',
};

test('weekends are Friday to Sunday and Saturday to Monday', () => {
  const windows = upcomingWeekends('2026-11-11', 4);
  assert.equal(windows.length, 8);
  assert.deepEqual(windows[0], { pattern: 'fri-sun', depart: '2026-11-13', returnDate: '2026-11-15' });
  assert.deepEqual(windows[1], { pattern: 'sat-mon', depart: '2026-11-14', returnDate: '2026-11-16' });
  assert.equal(windows[2].depart, '2026-11-20');
  assert.equal(windows[7].depart, '2026-12-05');
  const fromSaturday = upcomingWeekends('2026-11-14', 1);
  assert.equal(fromSaturday[0].depart, '2026-11-20');
  assert.equal(fromSaturday[1].depart, '2026-11-14');
});

test('India calendar date follows Asia/Kolkata', () => {
  assert.equal(istDay(new Date('2026-11-11T18:30:00Z')), '2026-11-12');
  assert.equal(istDay(new Date('2026-11-11T18:00:00Z')), '2026-11-11');
});

test('weekend routes skip the origin and stay inside the search list', () => {
  const queries = weekendQueries('DEL', '2026-11-11', 4);
  assert.equal(queries.length, 8);
  assert.equal(queries.some((item) => item.destination === 'DEL'), false);
  assert.equal(queries.every((item) => /^[A-Z]{3}$/.test(item.destination)), true);
});

test('a deal link carries the marker and subid, never a token or a discount', () => {
  const href = dealSearchHref({ origin: 'DEL', destination: 'DXB', depart: '2026-11-13', returnDate: '2026-11-15' }, '123456');
  assert.equal(href.includes('marker=123456'), true);
  assert.equal(href.includes('subid=takeotrip-deals'), true);
  assert.equal(href.includes('token'), false);
  const card = cardFromOffer(offer, '123456', 'fri-sun', { depart: '2026-11-13', returnDate: '2026-11-15' });
  assert.ok(card);
  assert.equal(card.price, 4820);
  assert.equal(card.photo, undefined);
  const dumped = JSON.stringify(card);
  assert.equal(/discount|percent|strike|% off/i.test(dumped), false);
  assert.equal(cardFromOffer(offer, '', 'fri-sun', { depart: '2026-11-20', returnDate: '2026-11-22' }), null);
  const dubai = cardFromOffer({ ...offer, destination: 'DXB' }, '123456');
  assert.equal(dubai?.photo, 'dubai');
});

test('sample fares are dropped and the deals API does not invent prices', async () => {
  delete process.env.TRAVELPAYOUTS_TOKEN;
  assert.equal(acceptLiveOffer('sample', offer), null);
  assert.equal(acceptLiveOffer('live', offer)?.price, 4820);
  const city = await cachedCityFares('DEL');
  assert.deepEqual(city.offers, []);
  assert.equal(city.error, 'no_token');
  const result = await dispatch('/api/deals?origin=BOM', { ip: 'deals-test-empty' });
  assert.equal(result.status, 503);
  const body = result.body as { cheapest: unknown[]; weekends: unknown[]; message: string };
  assert.deepEqual(body.cheapest, []);
  assert.deepEqual(body.weekends, []);
  assert.equal(body.message.includes('Sample fares are not shown'), true);
  assert.equal(JSON.stringify(body).includes('4820'), false);
  const bad = await dispatch('/api/deals?origin=XXX', { ip: 'deals-test-bad' });
  assert.equal(bad.status, 400);
});

test('deal answers stay in range and the nav does not add Deals', () => {
  assert.equal(dealFaqs.length, 4);
  for (const item of dealFaqs) {
    const words = item.a.split(/\s+/).filter(Boolean).length;
    assert.equal(words >= 40 && words <= 80, true, `${item.q} has ${words} words`);
  }
  const base = readFileSync('src/layouts/Base.astro', 'utf8');
  const nav = base.slice(base.indexOf('const links'), base.indexOf('</nav>'));
  assert.equal(nav.includes('/deals'), false);
  assert.equal(nav.includes('/flight-status'), false);
  assert.equal(base.includes('href="/flight-status"'), true);
  assert.equal(base.includes('href="/deals"'), false);
  const index = readFileSync('src/pages/index.astro', 'utf8');
  assert.equal(index.includes('href="/deals"'), true);
  assert.equal(index.includes('href="#deals"'), false);
  assert.equal(index.includes('See all deals'), true);
  assert.equal(index.includes('id="deals"'), true);
  const page = readFileSync('src/pages/deals.astro', 'utf8');
  assert.equal(page.includes('% off'), false);
  assert.equal(page.includes('<s>'), false);
  assert.equal(page.includes('line-through'), false);
});
