import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { dateFace, suggestionView } from '../src/lib/search-face.ts';
import type { Place } from '../src/lib/places.ts';

const delhi: Place = { code: 'DEL', city: 'Delhi', name: 'Delhi', country: 'India', countryCode: 'IN', type: 'city' };
const goa: Place = { code: 'GOI', city: 'Goa', name: 'Goa Dabolim', country: 'India', countryCode: 'IN', type: 'airport' };

test('date face shows weekday, day, and month for the submitted date', () => {
  assert.deepEqual(dateFace('2026-12-23'), { weekday: 'Wed', day: '23', month: 'Dec 2026' });
  assert.equal(dateFace('23-12-2026'), null);
});

test('suggestion row keeps the code in the stored label', () => {
  const city = suggestionView(delhi);
  assert.equal(city.label, 'Delhi (DEL)');
  assert.equal(city.city, 'Delhi');
  assert.equal(city.detail, 'India');
  assert.equal(city.code, 'DEL');
  const airport = suggestionView(goa);
  assert.equal(airport.detail, 'Goa Dabolim · India');
  assert.equal(airport.label, 'Goa (GOI)');
});

test('flight search form still posts the same fields', () => {
  const panel = readFileSync('src/components/SearchPanel.astro', 'utf8');
  const flights = readFileSync('src/pages/flights/index.astro', 'utf8');
  assert.match(panel, /data-fare-form action="\/search" method="get"/);
  for (const name of ['origin', 'destination', 'depart', 'return', 'adults', 'trip', 'currency', 'subid']) {
    assert.equal(panel.includes(`name="${name}"`), true, name);
  }
  assert.match(panel, /name="currency" value="INR"/);
  assert.match(panel, /subid = 'takeotrip-home'/);
  assert.match(flights, /subid="takeotrip-flights"/);
  assert.match(panel, /name="subid" value="takeotrip-hotels"/);
});
