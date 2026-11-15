import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBookUrl, buildSearchPath } from '../src/lib/affiliate.ts';
import { resetSearchCache, searchFlights } from '../src/lib/flight-search.ts';

test('search path encodes dates and adults', () => {
  const path = buildSearchPath({
    origin: 'DEL',
    destination: 'GOI',
    depart: '2026-12-15',
    returnDate: '2026-12-20',
    adults: 1,
    trip: 'round',
  });
  assert.equal(path, '/search/DEL1512GOI20121');
});

test('book link carries marker and sub_id, never the token', () => {
  const url = buildBookUrl('/search/DEL1512DXB1', '123456', 'takeotrip-home');
  assert.equal(url.includes('marker=123456'), true);
  assert.equal(url.includes('sub_id=takeotrip-home'), true);
  assert.equal(url.includes('secret-token'), false);
});

test('no token returns labelled samples and hides the token', async () => {
  delete process.env.TRAVELPAYOUTS_TOKEN;
  process.env.TRAVELPAYOUTS_MARKER = '999';
  resetSearchCache();
  const body = await searchFlights({
    origin: 'DEL',
    destination: 'DXB',
    depart: '2026-12-15',
    returnDate: '2026-12-20',
    adults: 1,
    currency: 'INR',
    trip: 'round',
    subid: 'takeotrip-test',
  });
  assert.equal(body.source, 'sample');
  assert.equal(body.results.length > 0, true);
  const raw = JSON.stringify(body);
  assert.equal(raw.includes('Sample'), true);
  assert.equal(raw.includes('super-secret-token-value'), false);
  assert.equal(body.results[0].bookUrl.includes('marker=999'), true);
});
