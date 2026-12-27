import test from 'node:test';
import assert from 'node:assert/strict';
import { HOTELS } from '../supabase/functions/guest-auth/hotels.ts';
import { hotelCard, hotelSection } from '../supabase/functions/guest-auth/hotel-cards.ts';

const hotel = { name: 'Rose & "Thorn"', tier: 'Budget', price: [35000, 55000], airport: 9 };

test('every hotel has sensible facts', () => {
  assert.equal(new Set(HOTELS.map((h) => h.name)).size, HOTELS.length, 'no hotel is listed twice');
  for (const h of HOTELS) {
    assert.ok(h.price[0] < h.price[1], `${h.name}: the lowest price comes first`);
    if (h.phone) assert.match(h.phone, /^\+234 \d{3} \d{3} \d{4}$/, `${h.name}: phone number`);
    if (h.book) assert.equal(new URL(h.book).protocol, 'https:', `${h.name}: booking link`);
    assert.equal(Boolean(h.lat), Boolean(h.lon), `${h.name}: map position`);
  }
});

test('phone numbers belong to one hotel, never to a booking agent', () => {
  const phones = HOTELS.flatMap((h) => h.phone ?? []);
  assert.equal(new Set(phones).size, phones.length);
  assert.ok(!phones.includes('+234 813 787 3855'), 'this agent is listed for several Enugu hotels');
});

test('a card with little information is still complete and safe', () => {
  const html = hotelCard(hotel, 0);
  assert.ok(html.includes('Rose &amp; &quot;Thorn&quot;') && !html.includes('Rose & "'));
  assert.match(html, /₦35,000/);
  assert.match(html, /View map/);
  assert.doesNotMatch(html, /undefined|tel:|<ul|Book now/);
});

test('the drawing never promises a pool the hotel does not have', () => {
  assert.doesNotMatch(hotelCard(hotel, 0), /s-water/);
  assert.match(hotelCard({ ...hotel, amenities: ['Pool'] }, 0), /s-water/);
});

test('a photo replaces the drawing', () => {
  const html = hotelCard({ ...hotel, photo: '/photos/rose.jpg' }, 0);
  assert.match(html, /<img src="\/photos\/rose\.jpg" alt="Rose &amp;/);
  assert.doesNotMatch(html, /<svg class="hotel-scene"/);
});

test('the filters count every hotel', () => {
  const html = hotelSection();
  const counts = [...html.matchAll(/hf-btn[^>]*>[^<]+<span>(\d+)/g)].map((m) => Number(m[1]));
  assert.deepEqual(counts, [HOTELS.length, ...['Luxury', 'Mid-Range', 'Budget'].map((t) => HOTELS.filter((h) => h.tier === t).length)]);
});
